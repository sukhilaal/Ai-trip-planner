import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api } from "@/lib/api";
import { signInWithGoogleFirebase, signOutFirebase } from "@/lib/firebase";
import { User } from "@/types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  loginWithGoogle: () => Promise<{ isNewUser: boolean }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateCoinBalance: (newBalance: number) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await api.get<{ success: boolean; user: User }>("/auth/me");
      setUser(res.data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const loginWithGoogle = async (): Promise<{ isNewUser: boolean }> => {
    const idToken = await signInWithGoogleFirebase();
    const res = await api.post<{
      success: boolean;
      isNewUser: boolean;
      user: User;
    }>("/auth/google", { idToken });
    setUser(res.data.user);
    return { isNewUser: res.data.isNewUser };
  };

  const logout = async (): Promise<void> => {
    await api.post("/auth/logout").catch(() => undefined);
    await signOutFirebase();
    setUser(null);
  };

  const updateCoinBalance = (newBalance: number) => {
    setUser((prev) => (prev ? { ...prev, coinBalance: newBalance } : null));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        loginWithGoogle,
        logout,
        refreshUser,
        updateCoinBalance,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
