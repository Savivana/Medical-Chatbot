// src/components/ThreadList.tsx
import { Plus, MessageSquare, Trash2 } from 'lucide-react';
import type { Thread } from '../types';

interface ThreadListProps {
  threads: Thread[];
  activeThreadId: string | null;
  onSelectThread: (threadId: string) => void;
  onCreateThread: () => void;
  onDeleteThread: (threadId: string) => void;
}

export default function ThreadList({
  threads,
  activeThreadId,
  onSelectThread,
  onCreateThread,
  onDeleteThread,
}: ThreadListProps) {
  return (
    <div className="w-64 bg-gray-900 text-white flex flex-col h-screen">
      <div className="p-4 border-b border-gray-700">
        <button
          onClick={onCreateThread}
          className="w-full flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition"
        >
          <Plus size={20} />
          <span>New Chat</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {threads.map((thread) => (
          <div
            key={thread.id}
            className={`p-3 border-b border-gray-800 cursor-pointer hover:bg-gray-800 transition group ${
              activeThreadId === thread.id ? 'bg-gray-800' : ''
            }`}
            onClick={() => onSelectThread(thread.id)}
          >
            <div className="flex items-start gap-2">
              <MessageSquare size={18} className="mt-1 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{thread.title}</div>
                <div className="text-xs text-gray-400">
                  {new Date(thread.createdAt).toLocaleDateString()}
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteThread(thread.id);
                }}
                className="opacity-0 group-hover:opacity-100 transition"
              >
                <Trash2 size={16} className="text-red-400 hover:text-red-300" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
