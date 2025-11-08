import { Request, Response } from "express";
import jwt, { Secret } from "jsonwebtoken";
import type { StringValue } from "ms";
import dotenv from "dotenv";

import { createUser, findUserByEmail } from "../services/user.service";
import User from "../models/user";
import { RegisterDTO, LoginDTO } from "../types/dtos/user.dto";

dotenv.config();

/* ============================
   ENV & Typage sûrs
============================ */
const JWT_SECRET_ENV = process.env.JWT_SECRET;
if (!JWT_SECRET_ENV) {
  // Échec explicite si la variable n'est pas renseignée (build/runtime)
  throw new Error("JWT_SECRET is not set");
}
const JWT_SECRET: Secret = JWT_SECRET_ENV as Secret;

// expiresIn accepte number | ms.StringValue (ex: "1d", "60s", 3600)
const JWT_EXPIRES_IN_ENV = process.env.JWT_EXPIRES_IN;
const JWT_EXPIRES_IN: StringValue | number =
  (JWT_EXPIRES_IN_ENV as StringValue) ?? "1d";

/* ============================
   Helper pour signer un token
============================ */
function signToken(payload: object) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

/* ============================
   Controllers
============================ */
export const register = async (req: Request, res: Response) => {
  try {
    const payload: RegisterDTO = req.body;

    const existing = await findUserByEmail(payload.email);
    if (existing) {
      return res.status(400).json({ message: "Email déjà utilisé" });
    }

    const user = await createUser(payload);
    const userId = user._id.toString();

    const token = signToken({ sub: userId, typ: "access" });

    return res.status(201).json({
      user: { id: userId, email: user.email, nom: user.lastName, prenom: user.firstName },
      token,
    });
  } catch (err) {
    console.error("[register] error:", err);
    return res.status(500).json({ message: "Erreur serveur" });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const payload: LoginDTO = req.body;

    const user = await User.findOne({ email: payload.email });
    if (!user) return res.status(401).json({ message: "Identifiants invalides" });

    const match = await user.comparePassword(payload.password);
    if (!match) return res.status(401).json({ message: "Identifiants invalides" });

    const userId = user._id.toString();

    const token = signToken({ sub: userId, typ: "access" });

    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 60 * 60 * 1000, // 1h
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      // domain/path à ajouter si nécessaire
    });

    return res.json({
      user: { id: userId, email: user.email, nom: user.lastName, prenom: user.firstName },
      token,
    });
  } catch (err) {
    console.error("[login] error:", err);
    return res.status(500).json({ message: "Erreur serveur" });
  }
};
