  import type { Request, Response, NextFunction } from 'express';
  import { admin } from '../config/firebase';

  export interface AuthedRequest extends Request {
    user?: admin.auth.DecodedIdToken;
  }

  export async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
    const header = req.headers.authorization || '';
    const match = header.match(/^Bearer (.+)$/);

    if (!match) {
      res.status(401).json({ error: 'Missing Authorization Bearer token' });
      return;
    }

    try {
      const decoded = await admin.auth().verifyIdToken(match[1]);
      req.user = decoded;
      next();
    } catch (e) {
      res.status(401).json({ error: 'Invalid or expired token' });
    }
  }
