import { useEffect, useState, type ReactNode } from "react";
import { apiClient, setUnauthenticatedHandler } from "../api/client";
import { AuthContext, type User } from "./AuthContext";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  const login = async (username: string, password: string): Promise<void> => {
    const user = await apiClient<User>("/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
    setUser(user);
  };

  const logout = async (): Promise<void> => {
    await apiClient<void>("/logout", {
      method: "POST",
    });
    setUser(null);
  };

  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const me = await apiClient<User>("/me");
        setUser(me);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  useEffect(() => {
    setUnauthenticatedHandler(() => setUser(null));
    return () => setUnauthenticatedHandler(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};