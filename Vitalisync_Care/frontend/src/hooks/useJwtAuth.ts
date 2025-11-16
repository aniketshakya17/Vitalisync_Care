import { useContext } from "react";
import { JwtAuthContext } from "@/contexts/authContextBase";

export function useJwtAuth() {
  const ctx = useContext(JwtAuthContext);
  if (!ctx) throw new Error("useJwtAuth must be used within JwtAuthProvider");
  return ctx;
}