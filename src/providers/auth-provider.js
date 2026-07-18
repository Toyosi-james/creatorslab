"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import { AUTH_STORAGE_KEY } from "@/constants/auth";
import { ROUTES } from "@/constants/routes";
import { authService } from "@/services/auth";

const AuthContext = createContext(null);

const AUTH_ROUTES = [
  ROUTES.login,
  ROUTES.signup,
  ROUTES.forgotPassword,
  ROUTES.verifyEmail,
  ROUTES.onboarding,
];

export function AuthProvider({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const session = await authService.getSession();
      if (!session) {
        setUser(null);
        return null;
      }
      const store = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) ?? "{}");
      const found = store.users?.find((u) => u.id === session.userId);
      if (found) {
        const { password: _, ...safe } = found;
        setUser(safe);
        return safe;
      }
      setUser(null);
      return null;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    refresh().finally(() => setIsLoading(false));
  }, [refresh]);

  const signUp = useCallback(
    async (data) => {
      const result = await authService.signUp(data);
      setUser(result.user);
      return result;
    },
    [],
  );

  const signIn = useCallback(async (data) => {
    const result = await authService.signIn(data);
    setUser(result.user);
    return result;
  }, []);

  const signOut = useCallback(async () => {
    await authService.signOut();
    setUser(null);
    router.push(ROUTES.home);
  }, [router]);

  const verifyEmail = useCallback(async (code) => {
    const result = await authService.verifyEmail(code);
    setUser(result.user);
    return result;
  }, []);

  const completeOnboarding = useCallback(async (data) => {
    const result = await authService.completeOnboarding(data);
    setUser(result.user);
    return result;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        signUp,
        signIn,
        signOut,
        verifyEmail,
        completeOnboarding,
        refresh,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export function AuthGuard({ children }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace(ROUTES.home);
      return;
    }
    if (!user.emailVerified && pathname !== ROUTES.verifyEmail) {
      router.replace(ROUTES.verifyEmail);
      return;
    }
    if (user.emailVerified && !user.onboardingComplete && pathname !== ROUTES.onboarding) {
      router.replace(ROUTES.onboarding);
    }
  }, [user, isLoading, router, pathname]);

  if (isLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  if (!user.emailVerified || !user.onboardingComplete) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  return children;
}

export function GuestGuard({ children }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading || !user) return;
    if (!user.emailVerified) {
      router.replace(ROUTES.verifyEmail);
    } else if (!user.onboardingComplete) {
      router.replace(ROUTES.onboarding);
    } else {
      router.replace(ROUTES.create);
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  if (user) return null;

  return children;
}
