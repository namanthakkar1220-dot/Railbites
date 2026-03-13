import { useState, useEffect, useCallback } from 'react';
import { User } from '@/types';

interface UseAuthReturn {
  user: User | null;
  isLoading: boolean;
  login: (user: User) => void;
  logout: () => void;
  isLoggedIn: boolean;
}

const AUTH_STORAGE_KEY = 'railbites_user';
const AUTH_EVENT_NAME = 'auth-change';

/**
 * Custom hook for managing user authentication state
 * Syncs auth state across tabs and browser windows
 */
export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check user from localStorage
  const checkUser = useCallback(() => {
    try {
      const storedUser = localStorage.getItem(AUTH_STORAGE_KEY);
      const parsedUser = storedUser ? JSON.parse(storedUser) : null;
      setUser(parsedUser);
    } catch (error) {
      console.error('❌ Error parsing stored user:', error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initialize auth state on mount
  useEffect(() => {
    checkUser();
  }, [checkUser]);

  // Listen for auth changes
  useEffect(() => {
    const handleAuthChange = () => {
      checkUser();
    };

    // Listen for custom auth event
    window.addEventListener(AUTH_EVENT_NAME, handleAuthChange);

    // Listen for cross-tab storage changes
    window.addEventListener('storage', (e) => {
      if (e.key === AUTH_STORAGE_KEY) {
        handleAuthChange();
      }
    });

    return () => {
      window.removeEventListener(AUTH_EVENT_NAME, handleAuthChange);
      window.removeEventListener('storage', handleAuthChange);
    };
  }, [checkUser]);

  // Login function
  const login = useCallback((userData: User) => {
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData));
      setUser(userData);
      window.dispatchEvent(new Event(AUTH_EVENT_NAME));
      console.log('✓ User logged in:', userData.id);
    } catch (error) {
      console.error('❌ Login error:', error);
    }
  }, []);

  // Logout function
  const logout = useCallback(() => {
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      setUser(null);
      window.dispatchEvent(new Event(AUTH_EVENT_NAME));
      console.log('✓ User logged out');
    } catch (error) {
      console.error('❌ Logout error:', error);
    }
  }, []);

  return {
    user,
    isLoading,
    login,
    logout,
    isLoggedIn: !!user
  };
}
