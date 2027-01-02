# @moviestore/api

Express + Firebase Admin backend for MovieStore. Serves REST endpoints for movies, categories, cart, and orders.

## Setup

1. Copy `.env.example` → `.env.local`, fill `FIREBASE_DATABASE_URL`, `TMDB_TOKEN` and `WEB_ORIGIN`. The server does not start without them.
2. Place the Firebase service account key at `apps/api/serviceAccountKey.json`, or set `GOOGLE_APPLICATION_CREDENTIALS` to its path. Never commit it.
3. From the repo root: `pnpm --filter api dev`.

## Catalog (TMDB)

All endpoints accept `language=uk|en|sk` (default `uk`). Invalid parameters return 400; if TMDB is down and nothing is cached, the response is `502 { "error": "catalog_unavailable" }`.

- `GET  /catalog/trending` — top 10 movies of the week
- `GET  /catalog/movies` — a page of movies; use one of `list=popular|top_rated|now_playing` (default `popular`), `genre=<id>` or `query=<text>`, plus `page=1..5`
- `GET  /catalog/genres` — TMDB genres
- `GET  /catalog/movies/:id` — one movie with its trailers, by TMDB id

Prices are made up by the server from the movie's age: this is a demo shop.

## Cart

`movieId` is a TMDB id. The server looks up the title and price itself and stores them in the cart. Every endpoint returns the cart: `{ cartId, items: [{ movieId, title, posterUrl, unitPrice, quantity }], totalAmount }`.

- `POST /cart?language=uk` — body `{ cartId, movieId }`, adds one copy; `language` sets the language of the stored title
- `GET  /cart/:cartId` — read a cart; an unknown cart is empty
- `DELETE /cart/:cartId/:movieId` — remove one copy
- `DELETE /cart/:cartId` — clear the cart

## Orders

`POST /orders` turns a cart into an order and deletes the cart. Items and the total come from the stored cart; prices in the request are ignored.

- Header `Idempotency-Key: <uuid>` is required. Repeating a request with the same key returns the same order with 200 instead of 201.
- Body: `{ cartId, customer: { firstName, lastName, phoneNumber, email } }`
- Response: `{ orderId }`

## Old shop

- `GET  /movies` — all movies
- `GET  /movies/:slug/movie` — one movie by slug
- `GET  /categories` — all categories
- `GET  /categories/:slug/movies` — movies in a category

Default port: 5001 (override with `PORT`).
