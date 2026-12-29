import { Router } from "express";
import {
  addToCart,
  getCart,
  removeCart,
  removeFromCart,
} from "../controllers/cartController";
import AddToCartDto from "../dto/addToCartDto";
import validateDto from "../middlewares/validateDto";

const router = Router();

router.post("/", validateDto(AddToCartDto), addToCart);
router.get("/:cartId", getCart);
router.delete("/:cartId", removeCart);
router.delete("/:cartId/:movieId", removeFromCart);

export default router;
