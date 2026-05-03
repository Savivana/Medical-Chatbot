// medical-chatbot/functions/src/index.ts
import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { onRequest } from 'firebase-functions/v2/https';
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

app.use('/api/chat', requireAuth, chatRoutes);
app.use('/api/threads', requireAuth, threadRoutes);

export const api = onRequest(
  {
    secrets: ['GOOGLE_API_KEY', 'PINECONE_API_KEY', 'PINECONE_INDEX_NAME'],
    region: 'asia-south1', 
    memory: '256MiB',
    invoker: 'public',
  },
  app
);
