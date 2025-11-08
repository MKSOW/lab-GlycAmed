import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { createUser, findUserByEmail } from '../services/user.service';
import User from '../models/user';
import { RegisterDTO, LoginDTO } from '../types/dtos/user.dto';

dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET || 'changeme_really_secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d';

export const register = async (req: Request, res: Response) => {
  try {
    const payload: RegisterDTO = req.body;
    const existing = await findUserByEmail(payload.email);
    if (existing) return res.status(400).json({ message: 'Email déjà utilisé' });

    const user = await createUser(payload);
    const userId = user._id.toString(); // <-- clé
    const token = jwt.sign({ id: userId }, JWT_SECRET as string, { expiresIn: JWT_EXPIRES_IN as any });

    res.status(201).json({
      user: { id: userId, email: user.email, nom: user.lastName, prenom: user.firstName },
      token
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const payload: LoginDTO = req.body;
    const user = await User.findOne({ email: payload.email });
    if (!user) return res.status(401).json({ message: 'Identifiants invalides' });

    const match = await user.comparePassword(payload.password);
    if (!match) return res.status(401).json({ message: 'Identifiants invalides' });

    const userId = user._id.toString(); // <-- clé
    const token = jwt.sign({ id: userId }, JWT_SECRET as string, { expiresIn: JWT_EXPIRES_IN as any });

    res.cookie('token', token, {
      httpOnly: true,
      maxAge: 60 * 60 * 1000,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    });

    res.json({
      user: { id: userId, email: user.email, nom: user.lastName, prenom: user.firstName },
      token
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};
