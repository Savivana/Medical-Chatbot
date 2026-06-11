# 🩺 Medical Chatbot (RAG-Powered)

An intelligent, full-stack Medical Chatbot built on a Retrieval-Augmented Generation (RAG) architecture. This application utilizes **Google Gemini** for text embeddings and chat response generation, **Pinecone** as a vector database for semantic search, and **Firebase** (Hosting, Cloud Functions, Firestore, and Auth) for user management, conversation state, and secure deployment.

---

## 🏗️ System Architecture

The following diagram illustrates the request flow and data processing pipeline of the Medical Chatbot:

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend as React Frontend (Vite)
    participant Auth as Firebase Auth
    participant CloudFn as Firebase Cloud Functions (asia-south1)
    participant DB as Cloud Firestore
    participant Gemini as Gemini API
    participant Pinecone as Pinecone Vector DB

    User->>Frontend: Enter query/message
    Frontend->>Auth: Retrieve ID Token (Bearer Token)
    Auth-->>Frontend: ID Token
    Frontend->>CloudFn: POST /api/chat { threadId, message } with Bearer Auth
    Note over CloudFn: Verify Token (requireAuth Middleware)
    
    CloudFn->>DB: Save User Message
    
    CloudFn->>Gemini: Generate Embedding (gemini-embedding-001)
    Gemini-->>CloudFn: 768-dim Vector Embedding
    
    CloudFn->>Pinecone: Query similar vectors (topK = 5)
    Pinecone-->>CloudFn: Top 5 Relevant Passages + Metadata (pages, snippets)
    
    CloudFn->>Gemini: Generate Completion (gemini-2.5-flash with Context + Prompt)
    Gemini-->>CloudFn: Natural Language Response
    
    CloudFn->>DB: Save Assistant Message
    CloudFn-->>Frontend: Return Answer + Source Citations
    Frontend-->>User: Display Response & References
```

---

## 🚀 Tech Stack

### Frontend
- **Framework:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS + PostCSS
- **Icons:** Lucide React
- **API Client:** Axios (with interceptors to attach Firebase ID Tokens dynamically)
- **Database Client:** Firebase Web SDK (for client-side auth & offline capabilities)

### Backend (Cloud Functions)
- **Framework:** Express + Node.js (V2 Firebase HTTPS Functions)
- **Deploy Region:** `asia-south1` (Mumbai)
- **Authentication:** Firebase Admin SDK (token verification middleware)
- **AI Integrations:**
  - `@google/generative-ai` & `@google/genai`
  - Embedding Model: `gemini-embedding-001`
  - Generation Model: `gemini-2.5-flash`
- **Vector Search:** `@pinecone-database/pinecone` (Namespace query routing)

---

## 🗂️ Folder Structure

```text
Medical-Chatbot/
├── .firebase/                    # Firebase CLI cache
├── .firebaserc                   # Firebase active project identifier
├── firebase.json                 # Firebase deployment configurations (Hosting rewrites, Cloud Functions)
├── firestore.rules               # Security rules for Cloud Firestore
├── firestore.indexes.json        # Database query index definitions
├── frontend/                     # React Single Page Application (SPA)
│   ├── .env                      # Frontend environment keys
│   ├── index.html                # App entry document
│   ├── package.json              # Client dependencies
│   ├── tailwind.config.js        # Tailwind layout styling
│   ├── tsconfig.json             # TypeScript project files config
│   └── src/
│       ├── App.tsx               # Main application routing and state coordination
│       ├── components/           # UI Components (AuthBar, Chat, Message, ThreadList, etc.)
│       ├── services/             # Firebase SDK client and HTTP Axios client
│       └── types/                # TypeScript interface declarations
└── functions/                    # Firebase Cloud Functions (Express API backend)
    ├── package.json              # Backend dependencies
    ├── tsconfig.json             # TypeScript settings for Cloud compilation
    └── src/
        ├── index.ts              # Express initialization and V2 Function exports
        ├── config/               # Firebase Admin initialization
        ├── middleware/           # Token validation middleware
        ├── routes/               # API endpoint route handlers (chat and threads)
        ├── services/             # Core integrations (Gemini, Pinecone, Firestore DB operations)
        └── types/                # Types and Interface signatures
```

---

## 🔐 Database Rules & Indexes

### Firestore Rules (`firestore.rules`)
To prevent unauthorized users from viewing or modifying other users' chats, Firestore enforces owner-only access rules:
- Users can read/write their own profile in `/users/{userId}`.
- Users can read/write their own subcollections in `/users/{userId}/{document=**}` (e.g. `threads` and `messages`).
- All other global reads/writes are denied by default.

### Firestore Indexes (`firestore.indexes.json`)
An index is specified on the `messages` collection to support querying conversations efficiently in chronological order:
- **Collection Group:** `messages`
- **Fields:** `threadId` (ASCENDING), `timestamp` (ASCENDING)

---

## 📡 API Endpoints

All routes except root `/` require a valid Firebase ID token sent via the `Authorization: Bearer <TOKEN>` header.

### Thread Management Routes
* **`POST /api/threads`**
  - Creates a new chat thread for the authenticated user.
  - *Response:* `Thread` object.
* **`GET /api/threads`**
  - Fetches all active threads for the user (sorted by `updatedAt` descending).
  - *Response:* Array of `Thread` objects.
* **`GET /api/threads/:threadId`**
  - Fetches details of a specific thread.
  - *Response:* `Thread` object.
* **`DELETE /api/threads/:threadId`**
  - Performs a batch delete operation to wipe the thread document and all messages under its subcollection.
  - *Response:* `{ success: true }`.
* **`GET /api/threads/:threadId/messages`**
  - Fetches the entire conversation history of a thread (sorted by `timestamp` ascending).
  - *Response:* Array of `Message` objects.

### Chat Routes
* **`POST /api/chat`**
  - Submits a user query, triggers the RAG workflow, and generates a response.
  - *Request Body:*
    ```json
    {
      "threadId": "string",
      "message": "string"
    }
    ```
  - *Response Body:*
    ```json
    {
      "message": {
        "id": "string",
        "threadId": "string",
        "userId": "string",
        "role": "assistant",
        "content": "string",
        "timestamp": 123456789
      },
      "sources": [
        {
          "page": 12,
          "text": "retrieved medical text snippet..."
        }
      ]
    }
    ```

---

## 🗃️ Data Schema

### Users Collection
`users/{userId}`
```typescript
interface UserProfile {
  uid: string;
  name: string;
  email: string | null;
  photoURL: string | null;
  updatedAt: FieldValue; // serverTimestamp()
}
```

### Threads Collection
`users/{userId}/threads/{threadId}`
```typescript
interface Thread {
  id: string;
  userId: string;
  title: string;
  createdAt: number;
  updatedAt: number;
}
```

### Messages Collection
`users/{userId}/threads/{threadId}/messages/{messageId}`
```typescript
interface Message {
  id: string;
  threadId: string;
  userId: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}
```

---

## ⚙️ Setup & Configuration

### Prerequisites
- Node.js (v20 recommended)
- Firebase CLI (`npm install -g firebase-tools`)
- A Google AI Studio Key (for Gemini)
- A Pinecone account and API key

### 1. Backend Secrets Configuration (Firebase Functions)
Firebase functions require environment configurations stored as Google Cloud Secrets. Configure these in your terminal before running/deploying:

```bash
# Configure Firebase CLI to point to your project
firebase use medical-chatbot-s1908

# Set Pinecone & Gemini API Keys
firebase functions:secrets:set GOOGLE_API_KEY="your-google-api-key"
firebase functions:secrets:set PINECONE_API_KEY="your-pinecone-api-key"
firebase functions:secrets:set PINECONE_INDEX_NAME="your-pinecone-index-name"
```

Additionally, you can specify custom models in the Cloud Functions configuration using the following environment variables (defined inside a `.env` file within the `functions` directory for local emulation or deployed using Firebase configuration):
- `GEMINI_EMBED_MODEL` (Default: `gemini-embedding-001`)
- `GEMINI_MODEL` (Default: `gemini-2.5-flash`)
- `PINECONE_NAMESPACE` (Default: `gale_v1`)

### 2. Frontend Configuration
Create a `.env` file under the `/frontend` directory:

```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=medical-chatbot-s1908.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=medical-chatbot-s1908
VITE_FIREBASE_APP_ID=your_firebase_app_id
VITE_FIREBASE_STORAGE_BUCKET=medical-chatbot-s1908.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_API_URL=/api
```

---

## 💻 Running Locally

### Start Backend Cloud Functions Emulator
Navigate to the functions folder, compile the code, and spin up the local emulator:
```bash
cd functions
npm install
npm run serve
```
This serves the API locally using the Firebase Emulator suite.

### Start Frontend App
Open a separate terminal window and launch the Vite development server:
```bash
cd frontend
npm install
npm run dev
```

---

## 🚢 Production Deployment

To deploy the entire project (Frontend to Firebase Hosting, database rules, index constraints, and backend Express app to Cloud Functions):

```bash
# Clean build and compile
cd functions && npm run build
cd ../frontend && npm run build
cd ..

# Deploy all configurations and codebase
firebase deploy
```
