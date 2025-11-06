import { Request, Response } from 'express';
import Conso from '../models/conso';
import axios from 'axios';
import { AuthRequest } from '../middlewares/auth.middleware';
import mongoose from 'mongoose';

/**
 * 🧃 Créer une consommation à partir d’un code-barres (OpenFoodFacts)
 */
export const createConso = async (req: AuthRequest, res: Response) => {
  try {
    const { barcode, lieu, notes } = req.body;
    const userId = req.userId;
    if (!userId) return res.status(400).json({ message: 'Utilisateur non authentifié' });
    if (!barcode) return res.status(400).json({ message: 'Barcode manquant' });

    // 🔎 1️⃣ Appel à OpenFoodFacts
    const response = await axios.get(`https://world.openfoodfacts.org/api/v0/product/${barcode}.json`);
    const product = response.data.product;
    if (!product) return res.status(404).json({ message: 'Produit introuvable sur OpenFoodFacts' });

    const produit = product.product_name || 'Produit inconnu';
    const sucre = product.nutriments?.sugars_serving || 0;
    const cafeine = product.nutriments?.caffeine_serving || 0;
    const calories = product.nutriments?.['energy-kcal_serving'] || 0;

    // 2️⃣ Création de la consommation
    const conso = new Conso({
      produit,
      sucre,
      cafeine,
      calories,
      lieu,
      notes,
      user: userId,
    });

    await conso.save();
    res.status(201).json(conso);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur ou produit non trouvé' });
  }
};

/**
 * 🔍 Liste de toutes les consommations d’un utilisateur connecté
 */
export const getConsoByUser = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(400).json({ message: 'Utilisateur non authentifié' });

    const consommations = await Conso.find({ user: userId }).sort({ createdAt: -1 });
    res.json(consommations);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

/**
 * 🧾 Liste complète (pour tests ou admin)
 */
export const getConso = async (_req: AuthRequest, res: Response) => {
  try {
    const consommations = await Conso.find().sort({ createdAt: -1 });
    res.json(consommations);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

/**
 * 📊 Dashboard du jour : totaux, top produit/lieu, alertes, récentes conso
 */
export const getDailyStats = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(400).json({ message: 'Utilisateur non authentifié' });

    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);

    // Totaux du jour
    const totalsAgg = await Conso.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId), createdAt: { $gte: start, $lte: end } } },
      {
        $group: {
          _id: null,
          totalSucre: { $sum: "$sucre" },
          totalCafeine: { $sum: "$cafeine" },
          totalCalories: { $sum: "$calories" },
          totalContributions: { $sum: 1 }
        }
      }
    ]);

    const totals = totalsAgg[0] || { totalSucre: 0, totalCafeine: 0, totalCalories: 0, totalContributions: 0 };

    // Top produit
    const topProductAgg = await Conso.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId), createdAt: { $gte: start, $lte: end } } },
      { $group: { _id: "$produit", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 }
    ]);
    const topProduct = topProductAgg[0]?._id || "—";

    // Top lieu
    const topPlaceAgg = await Conso.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId), createdAt: { $gte: start, $lte: end } } },
      { $group: { _id: "$lieu", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 }
    ]);
    const topPlace = topPlaceAgg[0]?._id || "—";

    // Dernières contributions
    const recentDocs = await Conso.find({
      user: userId,
      createdAt: { $gte: start, $lte: end }
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('user', 'nom prenom')
      .lean();

    const recent = recentDocs.map((c: any) => ({
      id: String(c._id),
      when: c.createdAt,
      text: `${c.user?.prenom || "Quelqu'un"} a ajouté ${c.produit}${c.lieu ? ` • ${c.lieu}` : ""}`
    }));

    // Alertes OMS
    const sugarExceeded = (totals.totalSucre || 0) > 50;
    const caffeineExceeded = (totals.totalCafeine || 0) > 400;

    res.json({
      totalSucre: totals.totalSucre || 0,
      totalCafeine: totals.totalCafeine || 0,
      totalCalories: totals.totalCalories || 0,
      totalContributions: totals.totalContributions || 0,
      alerts: { sugarExceeded, caffeineExceeded, bothExceeded: sugarExceeded && caffeineExceeded },
      topProduct,
      topPlace,
      recent
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

/**
 * 📅 Statistiques de la semaine
 */
export const getWeeklyStats = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(400).json({ message: 'Utilisateur non authentifié' });

    const startOfWeek = new Date();
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
    startOfWeek.setDate(diff);
    startOfWeek.setHours(0, 0, 0, 0);

    const consommations = await Conso.find({
      user: userId,
      createdAt: { $gte: startOfWeek }
    });

    const totalSucre = consommations.reduce((s, c) => s + c.sucre, 0);
    const totalCafeine = consommations.reduce((s, c) => s + c.cafeine, 0);
    const totalCalories = consommations.reduce((s, c) => s + c.calories, 0);
    const totalContributions = consommations.length;

    res.json({ totalSucre, totalCafeine, totalCalories, totalContributions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

/**
 * 🗓️ Statistiques du mois
 */
export const getMonthlyStats = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(400).json({ message: 'Utilisateur non authentifié' });

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const consommations = await Conso.find({
      user: userId,
      createdAt: { $gte: startOfMonth }
    });

    const totalSucre = consommations.reduce((s, c) => s + c.sucre, 0);
    const totalCafeine = consommations.reduce((s, c) => s + c.cafeine, 0);
    const totalCalories = consommations.reduce((s, c) => s + c.calories, 0);
    const totalContributions = consommations.length;

    res.json({ totalSucre, totalCafeine, totalCalories, totalContributions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};
