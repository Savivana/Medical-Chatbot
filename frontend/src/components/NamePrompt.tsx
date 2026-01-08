import { useState } from 'react';

interface NamePromptProps {
  initialName?: string | null;
  onSave: (name: string) => Promise<void>;
  onSkip?: () => void;
}

export default function NamePrompt({ initialName, onSave, onSkip }: NamePromptProps) {
  const [name, setName] = useState(initialName ?? '');
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    setSaving(true);
    try {
      await onSave(trimmed);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center bg-gray-100 p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow p-6 border border-gray-200">
        <div className="text-lg font-semibold text-gray-900">What should we call you?</div>
        <div className="text-sm text-gray-600 mt-1">
          This name will be used in your chat experience.
        </div>

        <form onSubmit={submit} className="mt-4 flex gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={saving || !name.trim()}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-400"
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
        </form>

        {onSkip && (
          <button
            onClick={onSkip}
            className="mt-3 text-sm text-gray-600 hover:text-gray-800"
          >
            Skip for now
          </button>
        )}
      </div>
    </div>
  );
}
