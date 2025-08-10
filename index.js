import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { MongoClient, ReturnDocument } from 'mongodb';

const app = express();
app.use(cors());
app.use(express.json());

const mongoUrl = process.env.MONGO_URL;
if (!mongoUrl) {
    console.error('❌ MONGO_URL is not set in environment variables');
    process.exit(1);
}

const client = new MongoClient(mongoUrl);
let counterCollection;

async function connectDB() {
    await client.connect();
    const db = client.db('counterdb');
    counterCollection = db.collection('counter');
    await counterCollection.updateOne(
        { _id: 'main' },
        { $setOnInsert: { value: 0 } },
        { upsert: true }
    );
}

app.get('/counter', async (req, res) => {
    const doc = await counterCollection.findOne({ _id: 'main' });
    res.json({ value: doc.value });
});

app.post('/increment', async (req, res) => {
    const result = await counterCollection.findOneAndUpdate(
        { _id: 'main' },
        { $inc: { value: 1 } },
        { returnDocument: ReturnDocument.AFTER }
    );
    console.log(result)
    res.json({ data: result.value });
});

async function startServer() {
    await connectDB();
    app.listen(3000, () => console.log('✅ Backend running on port 3000'));
}

startServer();
