import axios, { type RawAxiosRequestHeaders } from 'axios';
import type { Thread, Message, ChatRequest, ChatResponse } from '../types';
import { auth } from './firebase';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Add Firebase ID token to every request
api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;

  if (user) {
    const token = await user.getIdToken(); // Firebase ID token used by backend verifyIdToken. [web:6]
    config.headers = config.headers ?? {};
    (config.headers as RawAxiosRequestHeaders)['Authorization'] = `Bearer ${token}`;
  }

  return config;
});

export const chatApi = {
  createThread: async (): Promise<Thread> => {
    const { data } = await api.post<Thread>('/threads');
    return data;
  },

  getAllThreads: async (): Promise<Thread[]> => {
    const { data } = await api.get<Thread[]>('/threads');
    return data;
  },

  getThread: async (threadId: string): Promise<Thread> => {
    const { data } = await api.get<Thread>(`/threads/${threadId}`);
    return data;
  },

  deleteThread: async (threadId: string): Promise<void> => {
    await api.delete(`/threads/${threadId}`);
  },

  getMessages: async (threadId: string): Promise<Message[]> => {
    const { data } = await api.get<Message[]>(`/threads/${threadId}/messages`);
    return data;
  },

  sendMessage: async (request: ChatRequest): Promise<ChatResponse> => {
    const { data } = await api.post<ChatResponse>('/chat', request);
    return data;
  },
};
