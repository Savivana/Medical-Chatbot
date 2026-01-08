// medical-chatbot/functions/src/types/index.ts

export interface Message {
  id: string;
  threadId: string;
  userId: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface Thread {
  id: string;
  userId: string;
  title: string;
  createdAt: number;
  updatedAt: number;
}

export interface ChatRequest {
  threadId: string;
  message: string;
}

export interface RetrievedContext {
  text: string;
  page: number;
  score: number;
}
