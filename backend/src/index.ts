import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db';
import authRoutes from './routes/auth.routes';


dotenv.config();


const app = express();
const PORT = process.env.PORT || 3000;


app.use(cors());
app.use(express.json());


app.use('/api/auth', authRoutes);


app.get('/', (req, res) => res.send({ status: 'ok' }));


const start = async () => {
await connectDB();
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
};


start().catch(err => {
console.error('Failed to start', err);
});