import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db';
import authRoutes from './routes/auth.routes';
import consoRoutes from './routes/conso.routes';
import cookieParser from 'cookie-parser';
import productsRoutes from './routes/products.routes'


dotenv.config();


const app = express();
const PORT = process.env.PORT || 3000;

app.use(cookieParser());
app.use(cors());
app.use(express.json());


app.use('/api/auth', authRoutes);
app.use('/api/conso', consoRoutes);
app.use('/appi/product', productsRoutes);

app.get('/', (req, res) => res.send({ status: 'ok' }));


const start = async () => {
await connectDB();
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
};


start().catch(err => {
console.error('Failed to start', err);
});