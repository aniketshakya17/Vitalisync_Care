import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import api from "@/api/client";
import { deleteCookie } from "@/lib/cookies";
import { JwtAuthContext, User } from "./authContextBase";

export function JwtAuthProvider({ children }: { children: ReactNode }) {
	const [user, setUser] = useState<User | null>(null);

	useEffect(() => {
    // Try to fetch the current user using session cookies
    api.get("/users/me")
      .then((r) => setUser(r.data.user))
      .catch(async () => {
        // Attempt a refresh using httpOnly cookie, then retry
        try {
          await api.post("/auth/refresh");
          const r2 = await api.get("/users/me");
          setUser(r2.data.user);
        } catch {
          setUser(null);
        }
      });
	}, []);

	const login = useCallback(async (email: string, password: string) => {
    const res = await api.post("/auth/login", { email, password });
    // Cookies are set server-side; just store user
    setUser(res.data.user);
	}, []);

	const register = useCallback(async (payload: { name: string; email: string; password: string; role: User["role"] }) => {
    const res = await api.post("/auth/register", payload);
    // Cookies are set server-side; just store user
    setUser(res.data.user);
	}, []);

	const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      // Clean any non-httpOnly client cookies if present
      deleteCookie("accessToken");
      deleteCookie("refreshToken");
      setUser(null);
    }
	}, []);

	const value = useMemo(() => ({ user, login, register, logout }), [user, login, register, logout]);

	return <JwtAuthContext.Provider value={value}>{children}</JwtAuthContext.Provider>;
}

// Note: Hook moved to src/hooks/useJwtAuth.ts to satisfy Fast Refresh rules


