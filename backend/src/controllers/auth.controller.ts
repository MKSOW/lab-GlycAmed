import { Request, Response } from "express";
import jwt, { SignOptions, Secret } from "jsonwebtoken";
import dotenv from "dotenv";
import { createUser, findUserByEmail } from "../services/user.service";
import User from "../models/user";
import { RegisterDTO, LoginDTO } from "../types/dtos/user.dto";

dotenv.config();

// --- ENV & Typage sûrs ---
const JWT_SECRET_ENV = process.env.JWT_SECRET;
if (!JWT_SECRET_ENV) {
  // Rendra l'échec explicite sur Render si la variable n'est pas renseignée
  throw new Error("JWT_SECRET is not set");
}
const JWT_SECRET: Secret = JWT_SECRET_ENV as Secret;

// expiresIn accepte string | number (ex: "1d" ou 86400)
const JWT_EXPIRES_IN: string | number = process.env.JWT_EXPIRES_IN ?? "1d";

// Pour éviter de répéter la logique de signature
function signToken(payload: object, options?: SignOptions) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN, ...options });
}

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

    res.status(201).json({
      user: { id: userId, email: user.email, nom: user.lastName, prenom: user.firstName },
      token,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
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
      // domain/path si besoin
    });

    res.json({
      user: { id: userId, email: user.email, nom: user.lastName, prenom: user.firstName },
      token,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};
