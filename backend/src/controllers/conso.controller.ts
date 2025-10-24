import { Request, Response } from 'express';
import Conso from '../models/conso';
import axios from 'axios';
import { AuthRequest } from '../middlewares/auth.middleware';

export const createConso = async (req: AuthRequest, res: Response) => {
  try {
    const { barcode, lieu, notes } = req.body;
    const userId = req.userId; // middleware JWT doit ajouter req.user
    if (!userId) {
      return res.status(400).json({ message: 'Utilisateur non authentifié' });
    }

    if (!barcode) return res.status(400).json({ message: 'Barcode manquant' });

    // 1️⃣ Appel à OpenFoodFacts
    const response = await axios.get(`https://world.openfoodfacts.org/api/v0/product/${barcode}.json`);
    console.log(response.data.product);
    const product = response.data.product;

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

export const getConsoByUser = async (req: AuthRequest, res: Response) => {
  try {
    // On récupère l'ID soit depuis query param, soit depuis le JWT
    const userId = req.query.userId || req.userId;

    if (!userId) {
      return res.status(400).json({ message: 'Aucun utilisateur spécifié' });
    }

    const consommations = await Conso.find({ user: userId }).sort({ createdAt: -1 });

    res.json(consommations);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

export const getConso = async (eq: AuthRequest, res: Response) => {
  try {
    const consommations = await Conso.find().sort({ createdAt: -1 });

    res.json(consommations);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

export const getDailyStats = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(400).json({ message: 'Utilisateur non authentifié' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const consommations = await Conso.find({
      createdAt: { $gte: today },
    });

    const totalSucre = consommations.reduce((sum, conso) => sum + conso.sucre, 0);
    const totalCafeine = consommations.reduce((sum, conso) => sum + conso.cafeine, 0);
    const totalCalories = consommations.reduce((sum, conso) => sum + conso.calories, 0);
    const totalContributions = consommations.length;
    res.json({ totalSucre, totalCafeine, totalCalories, totalContributions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

export const getWeeklyStats = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(400).json({ message: 'Utilisateur non authentifié' });
    }

    const startOfWeek = new Date();
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is sunday
    startOfWeek.setDate(diff);
    startOfWeek.setHours(0, 0, 0, 0);

    const consommations = await Conso.find({
      createdAt: { $gte: startOfWeek },
    });

    const totalSucre = consommations.reduce((sum, conso) => sum + conso.sucre, 0);
    const totalCafeine = consommations.reduce((sum, conso) => sum + conso.cafeine, 0);
    const totalCalories = consommations.reduce((sum, conso) => sum + conso.calories, 0);
    const totalContributions = consommations.length;

    res.json({ totalSucre, totalCafeine, totalCalories, totalContributions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};


export const getMonthlyStats = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(400).json({ message: 'Utilisateur non authentifié' });
    }

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const consommations = await Conso.find({
      createdAt: { $gte: startOfMonth },
    });

    const totalSucre = consommations.reduce((sum, conso) => sum + conso.sucre, 0);
    const totalCafeine = consommations.reduce((sum, conso) => sum + conso.cafeine, 0);
    const totalCalories = consommations.reduce((sum, conso) => sum + conso.calories, 0);
    const totalContributions = consommations.length;

    res.json({ totalSucre, totalCafeine, totalCalories, totalContributions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};