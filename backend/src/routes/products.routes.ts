import { Router } from "express";
import { searchProducts } from "../controllers/product.controller";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

// Protégé (il faut être connecté pour rechercher)
router.get("/search", authMiddleware, searchProducts);

export default router;
