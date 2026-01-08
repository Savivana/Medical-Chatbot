// medical-chatbot/functions/src/services/gemini.service.ts
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);

export class GeminiService {
  private embedModel = genAI.getGenerativeModel({ 
    model: process.env.GEMINI_EMBED_MODEL || 'text-embedding-004' 
  });
  
  private chatModel = genAI.getGenerativeModel({ 
    model: process.env.GEMINI_MODEL || 'gemini-2.0-flash-exp' 
  });

  async generateEmbedding(text: string): Promise<number[]> {
    try {
      const result = await this.embedModel.embedContent(text);
      return result.embedding.values;
    } catch (error) {
      console.error('Embedding generation failed:', error);
      throw new Error('Failed to generate embedding');
    }
  }

  async generateResponse(prompt: string, context: string): Promise<string> {
    try {
      const fullPrompt = `
You are a medical assistant.

Rules:
- If the user greets or engages in small talk, respond politely.
- If the question is medical and the provided context is relevant, answer using it.
- If the question is medical but the context is insufficient, say you do not have enough information.
- Do NOT refuse greetings.

Context:
${context || "No medical context retrieved."}

User question:
${prompt}

Answer:
`;

      const result = await this.chatModel.generateContent(fullPrompt);
      return result.response.text();
    } catch (error) {
      console.error('Response generation failed:', error);
      throw new Error('Failed to generate response');
    }
  }
}

export const geminiService = new GeminiService();
