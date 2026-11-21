"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import {
  User,
  getToken,
  getUser,
  clearAuth,
} from "@/lib/auth";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    name: string,
    username: string,
    email: string,
    password: string,
    mobileNumber: string
  ) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUserState] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const token = getToken();
      const savedUser = getUser();
      if (token && savedUser && token.split(".").length === 3) {
        setUserState(savedUser);
      }
    } catch {
      // Silent in static mode
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (): Promise<void> => {
    // Offline mode: Auth is disabled for the static landing page
  };

  const register = async (): Promise<void> => {
    // Offline mode: Registration is disabled for the static landing page
  };

  const logout = (): void => {
    clearAuth();
    setUserState(null);
  };

  const value: AuthContextType = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
