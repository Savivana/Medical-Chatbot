// medical-chatbot/functions/src/index.ts
import dotenv from 'dotenv';
dotenv.config();

import * as functions from 'firebase-functions';
import express from 'express';
import cors from 'cors';
import chatRoutes from './routes/chat.routes';
import threadRoutes from './routes/thread.routes';
import './config/firebase';
import { requireAuth } from './middleware/auth';

const app = express();

app.use(cors({ origin: true }));
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Medical Chatbot API' });
});

app.use('/api/chat',requireAuth,chatRoutes);
app.use('/api/threads',requireAuth, threadRoutes);

export const api = functions.https.onRequest(app);
