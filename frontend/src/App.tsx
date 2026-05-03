// App.tsx
// frontend/src/App.tsx
import { useEffect, useMemo, useState } from 'react';
import { nanoid } from 'nanoid';
import type { User } from 'firebase/auth';
import { onAuthStateChanged, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

import Chat from './components/Chat';
import ThreadList from './components/ThreadList';
import AuthBar from './components/AuthBar';
import NamePrompt from './components/NamePrompt';

import { chatApi } from './services/api';
import { auth, firestore } from './services/firebase';
import type { Thread, Message } from './types';

export default function App() {
  const [user, setUser] = useState<User | null>(auth.currentUser);

  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Keep app aware of login/logout
  useEffect(() => {
    return onAuthStateChanged(auth, (u) => setUser(u));
  }, []);

  const needsName = useMemo(() => {
    if (!user) return false;
    return !(user.displayName && user.displayName.trim().length > 0);
  }, [user]);

  // Reset & load threads when user is ready
  useEffect(() => {
    setThreads([]);
    setActiveThreadId(null);
    setMessages([]);

    if (user && !needsName) {
      loadThreads();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, needsName]);

  // Load messages for selected thread
  useEffect(() => {
    if (user && !needsName && activeThreadId) {
      loadMessages(activeThreadId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, needsName, activeThreadId]);

  const loadThreads = async () => {
    try {
      const data = await chatApi.getAllThreads();
      setThreads(data);
    } catch (error) {
      console.error('Failed to load threads:', error);
    }
  };

  const loadMessages = async (threadId: string) => {
    try {
      const data = await chatApi.getMessages(threadId);
      setMessages((prev) => {
        // Prevent wiping optimistic messages if server hasn't saved them yet
        if (data.length === 0 && prev.length > 0) {
          return prev;
        }
        return data;
      });
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  const handleCreateThread = async () => {
    if (!user || needsName) return;

    try {
      const newThread = await chatApi.createThread();
      setThreads((prev) => [newThread, ...prev]);
      setActiveThreadId(newThread.id);
      setMessages([]);
    } catch (error) {
      console.error('Failed to create thread:', error);
    }
  };

  const handleDeleteThread = async (threadId: string) => {
    if (!user || needsName) return;

    try {
      await chatApi.deleteThread(threadId);
      setThreads((prev) => prev.filter((t) => t.id !== threadId));

      if (activeThreadId === threadId) {
        setActiveThreadId(null);
        setMessages([]);
      }
    } catch (error) {
      console.error('Failed to delete thread:', error);
    }
  };

  const handleSendMessage = async (content: string) => {
    if (!user || needsName) return;

    let targetThreadId = activeThreadId;

    if (!targetThreadId) {
      try {
        const newThread = await chatApi.createThread();
        setThreads((prev) => [newThread, ...prev]);
        setActiveThreadId(newThread.id);
        targetThreadId = newThread.id;
      } catch (error) {
        console.error('Failed to create thread:', error);
        alert('Failed to create thread. Please try again.');
        return;
      }
    }

    const userMessage: Message = {
      id: nanoid(),
      threadId: targetThreadId,
      role: 'user',
      content,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const response = await chatApi.sendMessage({
        threadId: targetThreadId,
        message: content,
      });

      setMessages((prev) => {
        const hasUserMsg = prev.some(m => m.id === userMessage.id);
        if (!hasUserMsg) {
          return [...prev, userMessage, response.message];
        }
        return [...prev, response.message];
      });
      await loadThreads();
    } catch (error) {
      console.error('Failed to send message:', error);
      alert('Failed to send message. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const saveName = async (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (!auth.currentUser) return;

    // Store name in Firebase Auth profile (displayName). [web:62]
    await updateProfile(auth.currentUser, { displayName: trimmed });

    // Mirror profile to Firestore users/{uid} for future app needs.
    // setDoc(..., { merge: true }) is the standard way to upsert. [web:85]
    await setDoc(
      doc(firestore, 'users', auth.currentUser.uid),
      {
        uid: auth.currentUser.uid,
        name: trimmed,
        email: auth.currentUser.email ?? null,
        photoURL: auth.currentUser.photoURL ?? null,
        updatedAt: serverTimestamp(), // server timestamp field. [web:86]
      },
      { merge: true }
    );

    // Refresh local state so UI updates immediately
    setUser({ ...auth.currentUser });
  };

  return (
    <div className="flex flex-col h-screen">
      <AuthBar onUserChanged={setUser} />

      {!user ? (
        <div className="flex-1 flex items-center justify-center bg-gray-100">
          <div className="text-center text-gray-700">
            <div className="text-xl font-semibold">Sign in to continue</div>
            <div className="text-sm text-gray-500 mt-1">
              Threads and messages are stored per user after login.
            </div>
          </div>
        </div>
      ) : needsName ? (
        <NamePrompt initialName={user.displayName} onSave={saveName} />
      ) : (
        <div className="flex flex-1">
          <ThreadList
            threads={threads}
            activeThreadId={activeThreadId}
            onSelectThread={setActiveThreadId}
            onCreateThread={handleCreateThread}
            onDeleteThread={handleDeleteThread}
          />
          <Chat
            messages={messages}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            userName={user.displayName}
          />
        </div>
      )}
    </div>
  );
}
