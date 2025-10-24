// src/routes/conso.routes.ts
import { Router } from 'express';
import { createConso, getConso, getConsoByUser, getDailyStats, getMonthlyStats, getWeeklyStats } from '../controllers/conso.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { get } from 'http';

const router = Router();

router.post('/', authMiddleware, createConso);
router.get('/', authMiddleware, getConso);
router.get('/ByUser', authMiddleware, getConsoByUser);
router.get('/summary/today', authMiddleware, getDailyStats);
router.get('/summary/week', authMiddleware, getWeeklyStats);
router.get('/summary/month', authMiddleware, getMonthlyStats);
export default router;
