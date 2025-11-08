import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";

import { connectDB } from "./config/db";
import authRoutes from "./routes/auth.routes";
import consoRoutes from "./routes/conso.routes";
import productsRoutes from "./routes/products.routes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.set("trust proxy", 1);

// DOIT correspondre exactement à ton front (pas de slash final)
const allowedOrigin = process.env.CORS_ORIGIN || "https://glycamed.onrender.com";

// 1) Middleware manuel pour garantir les en-têtes CORS sur TOUTES les requêtes
app.use((req, res, next) => {
  res.header("Vary", "Origin"); // bon pour le cache côté proxy
  res.header("Access-Control-Allow-Origin", allowedOrigin);
  res.header("Access-Control-Allow-Credentials", "true");
  res.header("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204); // préflight OK
  }
  next();
});

// 2) (optionnel mais OK) cors() en plus — ne casse rien
app.use(cors({
  origin: allowedOrigin,
  credentials: true,
  methods: ["GET","POST","PUT","PATCH","DELETE","OPTIONS"],
  allowedHeaders: ["Content-Type","Authorization"],
  exposedHeaders: ["set-cookie"],
  optionsSuccessStatus: 204,
}));

app.use(cookieParser());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/conso", consoRoutes);
app.use("/api/products", productsRoutes);

app.get("/healthz", (_req, res) => res.json({ status: "ok" }));
app.get("/", (_req, res) => res.json({ status: "ok" }));

const start = async () => {
  await connectDB();
  app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
};

start().catch((err) => {
  console.error("❌ Failed to start", err);
  process.exit(1);
});
