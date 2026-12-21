"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import apiClient from "@/lib/api";
import {
  User,
  getToken,
  setToken,
  getUser,
  setUser,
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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const token = getToken();
        const savedUser = getUser();
        if (token && savedUser && token.split(".").length === 3) {
          setUserState(savedUser);
          // Optionally refresh profile from backend to ensure role/user is up to date
          try {
            const res = await apiClient.get("/auth/profile");
            if (res.data?.user) {
              setUserState(res.data.user);
              setUser(res.data.user);
            }
          } catch (err: any) {
            if (err?.response?.status === 401) {
              clearAuth();
              setUserState(null);
            }
          }
        }
      } catch {
        clearAuth();
        setUserState(null);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    try {
      const response = await apiClient.post("/auth/login", { email, password });
      const { user: userData, token } = response.data;
      setToken(token);
      setUser(userData);
      setUserState(userData);
    } catch (err: any) {
      const message =
        err.response?.data?.error ||
        err.response?.data?.errors?.[0]?.msg ||
        "Login failed. Please check your credentials.";
      throw new Error(message);
    }
  };

  const register = async (
    name: string,
    username: string,
    email: string,
    password: string,
    mobileNumber: string
  ): Promise<void> => {
    try {
      const response = await apiClient.post("/auth/register", {
        name,
        username,
        email,
        password,
        mobileNumber,
      });
      const { user: userData, token } = response.data;
      setToken(token);
      setUser(userData);
      setUserState(userData);
    } catch (err: any) {
      const message =
        err.response?.data?.error ||
        err.response?.data?.errors?.[0]?.msg ||
        "Registration failed. Please try again.";
      throw new Error(message);
    }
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
