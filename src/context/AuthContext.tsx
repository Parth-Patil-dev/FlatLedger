import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { FLATMATE_USERS } from '../lib/constants';

interface AuthContextType {
  currentUser: User | null;
  flatmates: User[];
  isLoading: boolean;
  login: (userId: string) => void;
  logout: () => void;
  switchUser: (userId: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'flatledger_session_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [flatmates] = useState<User[]>(FLATMATE_USERS);
  // Default to first flatmate (Parth) or restore from session key
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const savedId = sessionStorage.getItem(AUTH_STORAGE_KEY);
      if (savedId) {
        const found = FLATMATE_USERS.find((u) => u.id === savedId);
        if (found) return found;
      }
    } catch {
      // Ignore sessionStorage failure
    }
    // Default active user is Parth
    return FLATMATE_USERS[0];
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const login = (userId: string) => {
    setIsLoading(true);
    const selected = flatmates.find((u) => u.id === userId);
    if (selected) {
      setCurrentUser(selected);
      try {
        sessionStorage.setItem(AUTH_STORAGE_KEY, selected.id);
      } catch {
        // Fallback
      }
    }
    setIsLoading(false);
  };

  const logout = () => {
    setCurrentUser(null);
    try {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Fallback
    }
  };

  const switchUser = (userId: string) => {
    login(userId);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        flatmates,
        isLoading,
        login,
        logout,
        switchUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
