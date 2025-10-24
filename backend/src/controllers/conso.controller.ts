import { Request, Response } from 'express';
import Conso from '../models/conso';
import axios from 'axios';

export const createConso = async (req: Request, res: Response) => {
  try {
    const { barcode, lieu, notes } = req.body;
    const userId = req.userId; // middleware JWT doit ajouter req.user

    if (!barcode) return res.status(400).json({ message: 'Barcode manquant' });

    // 1️⃣ Appel à OpenFoodFacts
    const response = await axios.get(`https://world.openfoodfacts.org/api/v0/product/${barcode}.json`);
    const product = response.data.product;

    const produit = product.product_name || 'Produit inconnu';
    const sucre = product.nutriments?.sugars_100g || 0;
    const cafeine = product.nutriments?.caffeine_100g || 0;
    const calories = product.nutriments?.energy_kcal_100g || 0;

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

export const getConsoByUser = async (req: Request, res: Response) => {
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

export const getConso = async (eq: Request, res: Response) => {
  try {
    const consommations = await Conso.find().sort({ createdAt: -1 });

    res.json(consommations);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

