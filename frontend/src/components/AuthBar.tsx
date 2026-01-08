// frontend/src/components/AuthBar.tsx
import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider } from '../services/firebase';

interface AuthBarProps {
  onUserChanged?: (user: User | null) => void;
}

export default function AuthBar({ onUserChanged }: AuthBarProps) {
  const [user, setUser] = useState<User | null>(auth.currentUser);

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      onUserChanged?.(u);
    });
  }, [onUserChanged]);

  const handleGoogleLogin = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <div className="w-full flex items-center justify-between px-4 py-2 bg-white border-b border-gray-200">
      <div className="text-sm text-gray-700">
        {user ? (
          <span>
            Signed in as <span className="font-semibold">{user.displayName || user.email}</span>
          </span>
        ) : (
          <span>Not signed in</span>
        )}
      </div>

      {user ? (
        <button
          onClick={handleLogout}
          className="px-3 py-1.5 rounded-md bg-gray-900 text-white hover:bg-gray-800"
        >
          Logout
        </button>
      ) : (
        <button
          onClick={handleGoogleLogin}
          className="px-3 py-1.5 rounded-md bg-blue-600 text-white hover:bg-blue-700"
        >
          Sign in with Google
        </button>
      )}
    </div>
  );
}
