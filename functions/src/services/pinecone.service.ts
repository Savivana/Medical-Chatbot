// medical-chatbot/functions/src/services/pinecone.service.ts
import { Pinecone } from '@pinecone-database/pinecone';
import type { RetrievedContext } from '../types';

export class PineconeService {
  private _pc: Pinecone | null = null;
  private _index: any = null;

  private get index() {
    if (!this._index) {
      this._pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY! });
      this._index = this._pc.index(process.env.PINECONE_INDEX_NAME!);
    }
    return this._index;
  }

  private namespace = process.env.PINECONE_NAMESPACE || 'gale_v1';

  async query(embedding: number[], topK: number = 5): Promise<RetrievedContext[]> {
    try {
      const results = await this.index.namespace(this.namespace).query({
        vector: embedding,
        topK,
        includeMetadata: true,
      });

      return results.matches.map((match: any) => ({
        text: (match.metadata?.text as string) || '',
        page: (match.metadata?.page as number) || 0,
        score: match.score || 0,
      }));
    } catch (error) {
      console.error('Pinecone query failed:', error);
      throw new Error('Failed to query vector database');
    }
  }
}

export const pineconeService = new PineconeService();