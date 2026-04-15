import {
  createContext, useContext, useState, useEffect, ReactNode,
} from "react";
import { AuthUser } from "../types";

interface AuthContextValue {
  user: AuthUser | null;
  login:  (user: AuthUser) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const raw = localStorage.getItem("gg_user");
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  });

  const login = (u: AuthUser) => {
    localStorage.setItem("gg_token", u.token);
    localStorage.setItem("gg_user",  JSON.stringify(u));
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem("gg_token");
    localStorage.removeItem("gg_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
}
