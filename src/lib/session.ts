import type { AuthSession } from "@/lib/types/index";

export const saveSession = (key: string, user: AuthSession | null) => {
  localStorage.setItem(key, JSON.stringify(user));
};

export const getSession = (key: string): AuthSession | null => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : null;
};

export const clearSession = (key: string) => {
  localStorage.removeItem(key);
};