// medical-chatbot/functions/src/routes/thread.routes.ts
import { Router } from 'express';
import { firestoreService } from '../services/firestore.service';
import type { AuthedRequest } from '../middleware/auth';

const router = Router();

router.post('/', async (req: AuthedRequest, res) => {
  const uid = req.user!.uid;
  const thread = await firestoreService.createThread(uid);
  res.json(thread);
});

router.get('/', async (req: AuthedRequest, res) => {
  const uid = req.user!.uid;
  const threads = await firestoreService.getAllThreads(uid);
  res.json(threads);
});

router.get('/:threadId', async (req: AuthedRequest, res): Promise<void> => {
  const uid = req.user!.uid;
  const thread = await firestoreService.getThread(uid, req.params.threadId);

  if (!thread) {
    res.status(404).json({ error: 'Thread not found' });
    return;
  }

  res.json(thread);
});


router.delete('/:threadId', async (req: AuthedRequest, res) => {
  const uid = req.user!.uid;
  await firestoreService.deleteThread(uid, req.params.threadId);
  res.json({ success: true });
});

router.get('/:threadId/messages', async (req: AuthedRequest, res) => {
  const uid = req.user!.uid;
  const messages = await firestoreService.getMessages(uid, req.params.threadId);
  res.json(messages);
});

export default router;
