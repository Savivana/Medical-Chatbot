// medical-chatbot/functions/src/config/firebase.ts
import * as admin from 'firebase-admin';

admin.initializeApp();

admin.firestore().settings({ ignoreUndefinedProperties: true });

export const db = admin.firestore();
export { admin };
