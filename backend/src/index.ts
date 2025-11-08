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

const allowedOrigin = process.env.CORS_ORIGIN || "https://glycamed.onrender.com";

const corsOptions: cors.CorsOptions = {
  origin: allowedOrigin,        // 👈 pas de '*', pas de fonction
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  exposedHeaders: ["set-cookie"],
  optionsSuccessStatus: 204,
};

// ✅ CORS tout en haut
app.use(cors(corsOptions));
// ✅ Répondre aux préflights manuellement (belt & suspenders)
app.options("*", cors(corsOptions));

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
