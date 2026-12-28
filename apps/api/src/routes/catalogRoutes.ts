import { Router } from "express";
import {
  listGenres,
  listMovies,
  listTrending,
  showMovie,
} from "../controllers/catalogController";

const router = Router();

router.get("/trending", listTrending);
router.get("/movies", listMovies);
router.get("/genres", listGenres);
router.get("/movies/:id", showMovie);

export default router;
