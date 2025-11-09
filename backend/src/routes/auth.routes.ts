import { Router } from "express";
import { register, login } from "../controllers/auth.controller";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

router.post("/register", register);
router.post("/login", login);

// test auth rapide
router.get("/me", authMiddleware, (req, res) => {
  res.json({ ok: true, userId: (req as any).userId });
});

export default router;
