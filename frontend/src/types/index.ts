// src/types/index.ts
export interface Message {
  id: string;
  threadId: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface Thread {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
}

export interface ChatRequest {
  threadId: string;
  message: string;
}

export interface ChatResponse {
  message: Message;
  sources?: Array<{
    page: number;
    text: string;
  }>;
}
