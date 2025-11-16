import { Navigate } from "react-router-dom";
import { ReactNode } from "react";
import { useJwtAuth } from "@/hooks/useJwtAuth";

export default function ProtectedRoute({ children, roles }: { children: ReactNode; roles?: Array<"doctor" | "patient" | "admin"> }) {
	const { user } = useJwtAuth();
	if (!user) return <Navigate to="/login" replace />;
	if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
	return <>{children}</>;
}


