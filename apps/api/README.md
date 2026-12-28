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
- `GET  /catalog/movies/:id` — one movie with its trailer, by TMDB id

Prices are made up by the server from the movie's age: this is a demo shop.

## Old shop, cart and orders

- `GET  /movies` — all movies
- `GET  /movies/:slug/movie` — one movie by slug
- `GET  /categories` — all categories
- `GET  /categories/:slug/movies` — movies in a category
- `POST /cart` — add item to cart
- `GET  /cart/:cartId` — read a cart
- `DELETE /cart/:cartId` — delete a cart
- `DELETE /cart/:cartId/:movieId` — remove one item
- `POST /orders` — create an order

Default port: 5001 (override with `PORT`).
