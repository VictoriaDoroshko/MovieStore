import "reflect-metadata";
import cors from "cors";
import express from "express";
import { requireEnv } from "./env";
import { errorHandler } from "./middlewares/errorHandler";
import catalogRoutes from "./routes/catalogRoutes";
import movieRoutes from "./routes/movieRoutes";
import categoryRoutes from "./routes/categoryRoutes";
import cartRoutes from "./routes/cartRoutes";
import orderRoutes from "./routes/orderRoutes";

requireEnv("TMDB_TOKEN");

const app = express();

app.use(cors({ origin: requireEnv("WEB_ORIGIN") }));
app.use(express.json());

app.use("/catalog", catalogRoutes);
app.use("/movies", movieRoutes);
app.use("/categories", categoryRoutes);
app.use("/cart", cartRoutes);
app.use("/orders", orderRoutes);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5001;
app.listen(PORT, () => {
  console.log(`[api] listening on http://localhost:${PORT}`);
});
