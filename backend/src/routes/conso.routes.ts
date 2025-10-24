// src/routes/conso.routes.ts
import { Router } from 'express';
import { createConso, getConso, getConsoByUser } from '../controllers/conso.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.post('/', authMiddleware, createConso);
router.get('/', authMiddleware, getConso);
router.get('/ByUser', authMiddleware, getConsoByUser);

export default router;
