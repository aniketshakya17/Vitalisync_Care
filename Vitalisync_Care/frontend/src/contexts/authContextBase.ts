import { createContext } from "react";

export type User = { userId: string; role: "doctor" | "patient" | "admin"; name: string };

export type AuthContextType = {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: { name: string; email: string; password: string; role: User["role"] }) => Promise<void>;
  logout: () => void;
};

export const JwtAuthContext = createContext<AuthContextType | undefined>(undefined);