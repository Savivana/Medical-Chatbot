// medical-chatbot/functions/src/services/gemini.service.ts
import { GoogleGenerativeAI } from '@google/generative-ai';

export class GeminiService {
  private _genAI: GoogleGenerativeAI | null = null;
  private _embedModel: any = null;
  private _chatModel: any = null;

  private get genAI() {
    if (!this._genAI) {
      this._genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);
    }
    return this._genAI;
  }

  private get embedModel() {
    if (!this._embedModel) {
      this._embedModel = this.genAI.getGenerativeModel({
        model: process.env.GEMINI_EMBED_MODEL || 'gemini-embedding-001'
      });
    }
    return this._embedModel;
  }

  private get chatModel() {
    if (!this._chatModel) {
      this._chatModel = this.genAI.getGenerativeModel(
        { model: process.env.GEMINI_MODEL || 'gemini-2.5-flash' },
        { apiVersion: 'v1alpha' }
      );
    }
    return this._chatModel;
  }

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
