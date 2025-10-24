import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';


dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET || 'changeme_really_secret';


export interface AuthRequest extends Request {
userId?: string;
}


export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
const authHeader = req.headers.authorization;
if (!authHeader) return res.status(401).json({ message: 'Token manquant' });


const token = authHeader.split(' ')[1];
try {
const payload = jwt.verify(token, JWT_SECRET) as any;
req.userId = payload.id;
next();
} catch (err) {
return res.status(401).json({ message: 'Token invalide' });
}
};