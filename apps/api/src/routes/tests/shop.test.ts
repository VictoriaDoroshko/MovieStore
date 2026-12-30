import "reflect-metadata";
import type { Server } from "http";
import type { AddressInfo } from "net";
import express from "express";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { errorHandler } from "../../middlewares/errorHandler";
import cartRoutes from "../cartRoutes";
import orderRoutes from "../orderRoutes";

/** Just enough of Firestore: documents by path, writes applied on commit. */
const { store, db } = vi.hoisted(() => {
  const store = new Map<string, any>();
  let nextId = 0;
  const read = async (ref: { path: string }) => ({
    data: () => structuredClone(store.get(ref.path)),
  });
  const db = {
    collection: (name: string) => ({
      doc: (id = `auto-${++nextId}`) => {
        const ref = { id, path: `${name}/${id}` };
        return {
          ...ref,
          get: () => read(ref),
          delete: async () => store.delete(ref.path),
        };
      },
    }),
    runTransaction: async (run: (transaction: unknown) => Promise<unknown>) => {
      const writes: (() => void)[] = [];
      const result = await run({
        get: read,
        set: (ref: { path: string }, data: unknown) =>
          writes.push(() => store.set(ref.path, data)),
        delete: (ref: { path: string }) =>
          writes.push(() => store.delete(ref.path)),
      });
      writes.forEach((write) => write());
      return result;
    },
  };
  return { store, db };
});

vi.mock("../../firebaseConfig", () => ({ db }));
vi.mock("../../services/tmdb", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../services/tmdb.js")>()),
  getMovie: async (id: number, language: string) => ({
    id,
    title: `Movie ${id} ${language}`,
    posterUrl: null,
    price: 14.99,
  }),
}));

const KEY = "3f2b8c1e-5d4a-4f6b-9c7d-1a2b3c4d5e6f";
const OTHER_KEY = "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d";
const customer = {
  firstName: "Леся",
  lastName: "Українка",
  phoneNumber: "+380501234567",
  email: "lesia@example.com",
};

let server: Server;

const call = async (
  method: string,
  path: string,
  body?: unknown,
  headers: Record<string, string> = {},
) => {
  const { port } = server.address() as AddressInfo;
  const response = await fetch(`http://127.0.0.1:${port}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: response.status, body: (await response.json()) as any };
};

const order = (body: unknown, key: string | null = KEY) =>
  call("POST", "/orders", body, key ? { "Idempotency-Key": key } : {});

const savedOrders = () =>
  [...store].filter(([path]) => path.startsWith("orders/"));

beforeAll(async () => {
  const app = express();
  app.use(express.json());
  app.use("/cart", cartRoutes);
  app.use("/orders", orderRoutes);
  app.use(errorHandler);
  await new Promise<void>((resolve) => {
    server = app.listen(0, "127.0.0.1", resolve);
  });
});

afterAll(() => {
  server.close();
});

beforeEach(() => {
  store.clear();
});

describe("cart", () => {
  it("stores the server's snapshot and ignores a price from the client", async () => {
    const { status, body } = await call("POST", "/cart?language=en", {
      cartId: "c1",
      movieId: 603,
      unitPrice: 0.01,
      title: "Hacked",
    });

    const cart = {
      cartId: "c1",
      items: [
        {
          movieId: 603,
          title: "Movie 603 en",
          posterUrl: null,
          unitPrice: 14.99,
          quantity: 1,
        },
      ],
      totalAmount: 14.99,
    };
    expect(status).toBe(200);
    expect(body).toEqual(cart);
    expect((await call("GET", "/cart/c1")).body).toEqual(cart);
  });

  it("lowers the quantity, removes the last copy, then reports 404", async () => {
    await call("POST", "/cart", { cartId: "c1", movieId: 603 });
    await call("POST", "/cart", { cartId: "c1", movieId: 603 });

    const once = await call("DELETE", "/cart/c1/603");
    expect(once.body.items[0].quantity).toBe(1);
    expect((await call("DELETE", "/cart/c1/603")).body.items).toEqual([]);
    expect((await call("DELETE", "/cart/c1/603")).status).toBe(404);
  });

  it("reads an unknown cart as empty without creating it", async () => {
    const { body } = await call("GET", "/cart/new");

    expect(body).toEqual({ cartId: "new", items: [], totalAmount: 0 });
    expect(store.size).toBe(0);
  });

  it.each([
    { cartId: "a/b", movieId: 603 },
    { cartId: "__x__", movieId: 603 },
    { movieId: 603 },
    { cartId: "c1", movieId: "603" },
    { cartId: "c1", movieId: 0 },
    { cartId: "c1" },
  ])("rejects %j", async (body) => {
    expect((await call("POST", "/cart", body)).status).toBe(400);
  });
});

describe("orders", () => {
  beforeEach(async () => {
    await call("POST", "/cart", { cartId: "c1", movieId: 603 });
    await call("POST", "/cart", { cartId: "c1", movieId: 603 });
  });

  it("takes items and total from the cart, not from the request", async () => {
    const { status, body } = await order({
      cartId: "c1",
      customer: { ...customer, role: "admin" },
      items: [{ movieId: 603, unitPrice: 0.01, quantity: 1 }],
      totalAmount: 0.01,
    });

    expect(status).toBe(201);
    expect(savedOrders()).toEqual([
      [
        `orders/${body.orderId}`,
        {
          cartId: "c1",
          customer,
          items: [
            {
              movieId: 603,
              title: "Movie 603 uk",
              unitPrice: 14.99,
              quantity: 2,
            },
          ],
          totalAmount: 29.98,
          status: "created",
          createdAt: expect.any(Date),
        },
      ],
    ]);
    expect(store.has("carts/c1")).toBe(false);
  });

  it("returns the same order for a repeated key", async () => {
    const first = await order({ cartId: "c1", customer });
    const second = await order({ cartId: "c1", customer }, KEY.toUpperCase());

    expect(second).toEqual({ status: 200, body: first.body });
    expect(savedOrders()).toHaveLength(1);
  });

  it("rejects a key already used for another cart", async () => {
    await order({ cartId: "c1", customer });
    await call("POST", "/cart", { cartId: "c2", movieId: 1 });

    const { status, body } = await order({ cartId: "c2", customer });
    expect([status, body.error]).toEqual([422, "idempotency_key_reused"]);
  });

  it("rejects an empty cart and does not burn the key", async () => {
    const { status, body } = await order(
      { cartId: "none", customer },
      OTHER_KEY,
    );

    expect([status, body.error]).toEqual([400, "cart_empty"]);
    expect(store.has(`idempotencyKeys/${OTHER_KEY}`)).toBe(false);
  });

  it.each([null, "not-a-uuid"])("rejects Idempotency-Key %j", async (key) => {
    const { status, body } = await order({ cartId: "c1", customer }, key);
    expect([status, body.error]).toEqual([400, "invalid_idempotency_key"]);
  });

  it.each([
    [undefined, "customer"],
    [[], "customer"],
    [{ ...customer, phoneNumber: "0501234567" }, "customer.phoneNumber"],
    [{ ...customer, email: "nope" }, "customer.email"],
    [{ ...customer, firstName: "" }, "customer.firstName"],
  ])("rejects customer %j", async (badCustomer, property) => {
    const { status, body } = await order({
      cartId: "c1",
      customer: badCustomer,
    });

    expect(status).toBe(400);
    expect(body.errors.map((error: any) => error.property)).toContain(property);
    expect(savedOrders()).toHaveLength(0);
  });
});
