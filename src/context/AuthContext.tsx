"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useSession, signOut as betterAuthSignOut } from "@/lib/auth-client";
import api from "@/lib/api";
import { User } from "@/types";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  refreshUser: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = useSession();
  const [user, setUser] = useState<User | null>(null);
  const [fetchingProfile, setFetchingProfile] = useState<boolean>(true);
  const router = useRouter();

  const refreshUser = useCallback(async () => {
    try {
      setFetchingProfile(true);
      const res = await api.get("/me");
      if (res.data?.user) {
        if (res.data.user.isBlocked) {
          toast.error("Your account has been blocked by an administrator.");
          await betterAuthSignOut();
          setUser(null);
          router.push("/sign-in");
          return;
        }
        setUser(res.data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setFetchingProfile(false);
    }
  }, [router]);

  useEffect(() => {
    if (!isPending) {
      if (session?.user) {
        refreshUser();
      } else {
        setUser(null);
        setFetchingProfile(false);
      }
    }
  }, [session, isPending, refreshUser]);

  const logout = async () => {
    try {
      await betterAuthSignOut();
      setUser(null);
      toast.success("Logged out successfully");
      router.push("/sign-in");
    } catch {
      toast.error("Failed to log out");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading: isPending || fetchingProfile,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);