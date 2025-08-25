"use client";
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode
} from "react";
import { jwtDecode } from "jwt-decode";

type Decoded = { sub?: string; username?: string; email?: string; exp?: number };

interface AuthContextShape {
  username: string | null;
  token: string | null;
  login: (token: string) => void;   // accept a JWT token
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextShape>({
  username: null,
  token: null,
  login: () => {},
  logout: () => {},
  loading: true
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // restore session on first load
    const stored = typeof window !== "undefined" ? localStorage.getItem("jwt") : null;
    if (stored) {
      applyToken(stored);
    } else {
      setLoading(false);
    }
  }, []);

  function applyToken(t: string) {
    try {
      const decoded: Decoded = jwtDecode(t);
      const name = decoded.username || decoded.sub || decoded.email || null;
      setToken(t);
      setUsername(name);
      localStorage.setItem("jwt", t);
    } catch {
      // invalid token -> clear
      setToken(null);
      setUsername(null);
      localStorage.removeItem("jwt");
    } finally {
      setLoading(false);
    }
  }

  function login(t: string) {
    applyToken(t);
  }

  function logout() {
    localStorage.removeItem("jwt");
    setToken(null);
    setUsername(null);
  }

  return (
    <AuthContext.Provider value={{ username, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  return useContext(AuthContext);
}