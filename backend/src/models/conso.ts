import { Schema, model, Document } from 'mongoose';

export interface Iconso extends Document {
    produit: string;
    sucre: number;
    cafeine: number;
    calories: number;
    temps: Date;
    lieu: string;
    notes: string;
    user: Schema.Types.ObjectId;
}


const ConsoSchema = new Schema<Iconso>({
    produit: { type: String, required: true },
    sucre: { type: Number, required: true },
    cafeine: { type: Number, required: true },
    calories: { type: Number, required: true },
    lieu: { type: String, required: false },
    notes: { type: String, required: false },
    user: { type: Schema.Types.ObjectId, ref: 'users', required: true }
}, { timestamps: true });

export default model<Iconso>('conso', ConsoSchema);