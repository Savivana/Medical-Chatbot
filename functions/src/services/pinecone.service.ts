// medical-chatbot/functions/src/services/pinecone.service.ts
import { Pinecone } from '@pinecone-database/pinecone';
import type { RetrievedContext } from '../types';

const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY! });

export class PineconeService {
  private index = pc.index(process.env.PINECONE_INDEX_NAME!);
  private namespace = process.env.PINECONE_NAMESPACE || 'gale_v1';

  async query(embedding: number[], topK: number = 5): Promise<RetrievedContext[]> {
    try {
      const results = await this.index.namespace(this.namespace).query({
        vector: embedding,
        topK,
        includeMetadata: true,
      });

      return results.matches.map(match => ({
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