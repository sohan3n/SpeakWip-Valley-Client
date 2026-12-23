"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import type { AuthUser } from "@/types/auth";

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  setUser: (user: AuthUser | null) => void;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Data-only fetch — no setState, so the mount effect below stays clean.
  const fetchUser = useCallback(async (): Promise<AuthUser | null> => {
    try {
      const data = await apiFetch<{ success: boolean; user: AuthUser }>(
        "/api/auth/me"
      );
      return data.user;
    } catch {
      return null;
    }
  }, []);

  const refreshUser = useCallback(async () => {
    setUser(await fetchUser());
    setIsLoading(false);
  }, [fetchUser]);

  // Mirror refreshUser on mount; state updates happen in the async callback
  // (after the await), never synchronously inside the effect.
  useEffect(() => {
    let active = true;
    fetchUser().then((nextUser) => {
      if (!active) return;
      setUser(nextUser);
      setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, [fetchUser]);

  const logout = useCallback(async () => {
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      toast.success("Signed out successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not sign out."
      );
    }
  }, []);

  const content = (
    <AuthContext.Provider
      value={{ user, isLoading, setUser, refreshUser, logout }}
    >
      {children}
    </AuthContext.Provider>
  );

  if (!GOOGLE_CLIENT_ID) {
    return content;
  }

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      {content}
    </GoogleOAuthProvider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}

export function getDashboardPath(role: AuthUser["role"]) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "instructor") return "/dashboard/instructor";
  return "/dashboard/student";
}