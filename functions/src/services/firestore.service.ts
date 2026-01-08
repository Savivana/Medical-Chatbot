import { nanoid } from 'nanoid';
import { db } from '../config/firebase';
import type { Thread, Message } from '../types';

export class FirestoreService {
  private userDoc(uid: string) {
    return db.collection('users').doc(uid);
  }

  private threadsCol(uid: string) {
    return this.userDoc(uid).collection('threads');
  }

  private messagesCol(uid: string, threadId: string) {
    return this.threadsCol(uid).doc(threadId).collection('messages');
  }

  async createThread(uid: string): Promise<Thread> {
    const thread: Thread = {
      id: nanoid(),
      userId: uid,
      title: 'New Conversation',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    await this.threadsCol(uid).doc(thread.id).set(thread);
    return thread;
  }

  async getAllThreads(uid: string): Promise<Thread[]> {
    const snap = await this.threadsCol(uid).orderBy('updatedAt', 'desc').get();
    return snap.docs.map(d => d.data() as Thread);
  }

  async getThread(uid: string, threadId: string): Promise<Thread | null> {
    const doc = await this.threadsCol(uid).doc(threadId).get();
    return doc.exists ? (doc.data() as Thread) : null;
  }

  async updateThread(uid: string, threadId: string, updates: Partial<Thread>): Promise<void> {
    await this.threadsCol(uid).doc(threadId).update({ ...updates, updatedAt: Date.now() });
  }

  async deleteThread(uid: string, threadId: string): Promise<void> {
    // Delete messages subcollection then thread doc
    const msgs = await this.messagesCol(uid, threadId).get();
    const batch = db.batch();
    msgs.docs.forEach(d => batch.delete(d.ref));
    batch.delete(this.threadsCol(uid).doc(threadId));
    await batch.commit();
  }

  async saveMessage(uid: string, message: Message): Promise<void> {
    await this.messagesCol(uid, message.threadId).doc(message.id).set(message);
  }

  async getMessages(uid: string, threadId: string): Promise<Message[]> {
    const snap = await this.messagesCol(uid, threadId).orderBy('timestamp', 'asc').get();
    return snap.docs.map(d => d.data() as Message);
  }
}

export const firestoreService = new FirestoreService();
