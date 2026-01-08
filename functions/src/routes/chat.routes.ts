// functions/src/routes/chat.routes.ts
import { Router } from 'express';
import { nanoid } from 'nanoid';
import { geminiService } from '../services/gemini.service';
import { pineconeService } from '../services/pinecone.service';
import { firestoreService } from '../services/firestore.service';
import type { ChatRequest, Message } from '../types';
import type { AuthedRequest } from '../middleware/auth';

const router = Router();

router.post('/', async (req: AuthedRequest, res): Promise<void> => {
  try {
    const uid = req.user?.uid;
    if (!uid) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // FIX: destructure from body so threadId/userMessage exist
    const { threadId, message: userMessage } = req.body as ChatRequest;

    if (!threadId || !userMessage) {
      res.status(400).json({ error: 'Missing threadId or message' });
      return;
    }

    // Ensure thread exists for this user
    const thread = await firestoreService.getThread(uid, threadId);
    if (!thread) {
      res.status(404).json({ error: 'Thread not found' });
      return;
    }

    // Save user message
    const userMsg: Message = {
      id: nanoid(),
      threadId,
      userId: uid,
      role: 'user',
      content: userMessage,
      timestamp: Date.now(),
    };
    await firestoreService.saveMessage(uid, userMsg);

    // Generate embedding for user query
    const embedding = await geminiService.generateEmbedding(userMessage);

    // Query Pinecone for relevant context
    const contexts = await pineconeService.query(embedding, 5);
    const contextText = contexts.map((ctx) => `[Page ${ctx.page}]: ${ctx.text}`).join('\n\n');

    // Generate response using Gemini
    const responseText = await geminiService.generateResponse(userMessage, contextText);

    // Save assistant message
    const assistantMsg: Message = {
      id: nanoid(),
      threadId,
      userId: uid,
      role: 'assistant',
      content: responseText,
      timestamp: Date.now(),
    };
    await firestoreService.saveMessage(uid, assistantMsg);

    // Update thread title if it's the first exchange
    const messages = await firestoreService.getMessages(uid, threadId);
    if (messages.length === 2) {
      const title = userMessage.length > 50 ? userMessage.substring(0, 50) + '...' : userMessage;
      await firestoreService.updateThread(uid, threadId, { title });
    }

    res.json({
      message: assistantMsg,
      sources: contexts.map((ctx) => ({
        page: ctx.page,
        text: ctx.text.substring(0, 200) + '...',
      })),
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Failed to process message' });
  }
});

export default router;
