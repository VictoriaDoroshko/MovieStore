import { isUUID } from "class-validator";
import type CreateOrderDto from "../dto/createOrderDto.dto";
import { db } from "../firebaseConfig";
import { readItems, totalOf } from "../lib/cart";
import { HttpError } from "../lib/httpError";
import { badRequest } from "../lib/parse";
import { respond } from "../middlewares/respond";

const parseIdempotencyKey = (value: string | undefined): string => {
  if (isUUID(value)) return (value as string).toLowerCase();
  throw badRequest(
    "invalid_idempotency_key",
    "The Idempotency-Key header must be a UUID.",
  );
};

const createOrder = respond(async (req, res) => {
  const key = parseIdempotencyKey(req.get("Idempotency-Key"));
  const { cartId, customer } = req.body as CreateOrderDto;
  const { firstName, lastName, phoneNumber, email } = customer;

  const keyRef = db.collection("idempotencyKeys").doc(key);
  const cartRef = db.collection("carts").doc(cartId);
  const orderRef = db.collection("orders").doc();

  const { orderId, isNew } = await db.runTransaction(async (transaction) => {
    const previous = (await transaction.get(keyRef)).data();
    if (previous) {
      if (previous.cartId !== cartId) {
        throw new HttpError(
          422,
          "idempotency_key_reused",
          "This Idempotency-Key was already used for another cart.",
        );
      }
      return { orderId: previous.orderId as string, isNew: false };
    }

    const items = readItems((await transaction.get(cartRef)).data());
    if (items.length === 0) {
      throw badRequest("cart_empty", "The cart is empty.");
    }

    const createdAt = new Date();
    transaction.set(orderRef, {
      cartId,
      customer: { firstName, lastName, phoneNumber, email },
      items: items.map(({ movieId, title, unitPrice, quantity }) => ({
        movieId,
        title,
        unitPrice,
        quantity,
      })),
      totalAmount: totalOf(items),
      status: "created",
      createdAt,
    });
    transaction.set(keyRef, { orderId: orderRef.id, cartId, createdAt });
    transaction.delete(cartRef);
    return { orderId: orderRef.id, isNew: true };
  });

  res.status(isNew ? 201 : 200);
  return { orderId };
});

export default createOrder;
