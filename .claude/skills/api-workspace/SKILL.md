---
name: api-workspace
description: Add Express routes and Firestore access in apps/api. Load before touching anything under apps/api/src.
---

# apps/api: Express + Firebase Admin

Port 5001. The endpoints are described in [apps/api/README.md](../../../apps/api/README.md).

## Layout

```
apps/api/src/
  server.ts             mounts routers, CORS and the error handler
  env.ts                loads .env.local, requireEnv()
  firebaseConfig.ts     admin.initializeApp, exports db and admin
  routes/               thin: wire URL → controller
  controllers/          business logic, Firestore queries
  services/             external APIs (TMDB)
  dto/                  request/response shapes
  lib/                  pure helpers, parsing of parameters, HttpError
  middlewares/          respond, validateDto, errorHandler
  types.ts              shared TS types
```

## New endpoint recipe

1. DTO in `dto/` for a request body: a class with `class-validator` decorators.
2. Controller in `controllers/<feature>Controller.ts`, wrapped in `respond`: return the result, and throw `HttpError` for an expected failure.
3. Route in `routes/<feature>Routes.ts`: one line per path, with `validateDto(Dto)` if there is a body.
4. Mount in `server.ts` with `app.use("/<feature>", <feature>Routes)`, above `errorHandler`.
5. Describe the endpoint in `apps/api/README.md` and add tests in a `tests/` folder.
6. Call it from the web: `apiGet` in a Server Component, or RTK Query in `features/<slice>/api/<slice>Api.ts` for client-side data.

```ts
export const getCart = respond(async (req) => {
  const cartId = parseCartId(req.params.cartId);
  const doc = await cartRef(cartId).get();
  return toCart(cartId, readItems(doc.data()));
});
```

## Firestore access

- Import `db` from `../firebaseConfig`.
- Read one document by id where possible. On a collection query always use `.limit(n)`: unbounded reads bill fast.
- Read and then write in one `db.runTransaction`, so that two quick requests do not overwrite each other.
- Never trust prices or titles from the client: the server takes them from the catalog.

## Secrets

- `serviceAccountKey.json` and `.env.local` are in `.gitignore`. Never commit them.
- Keep `apps/api/.env.example` current with every variable name, without secret values.
- Read required variables with `requireEnv("NAME")`: the server stops at boot with a clear message if one is missing.
