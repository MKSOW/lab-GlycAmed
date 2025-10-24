import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://bastienfournier:5oEU5m6W2rI3N5x3@glycameddb.mr2jdh4.mongodb.net/GlycAmedDB?retryWrites=true&w=majority';

export const connectDB = async (): Promise<void> => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log(' Connecté à MongoDB via Mongoose');
  } catch (error) {
    console.error(' Erreur de connexion MongoDB:', error);
    process.exit(1);
  }
};
