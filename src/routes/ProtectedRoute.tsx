// components/ProtectedRoute.tsx
import { Navigate } from 'react-router';
import { useAuthStore } from "@/stores/auth";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { isAuthenticated, isAdmin, logoutReason, setLogoutReason } = useAuthStore();

  if (!isAuthenticated && !isAdmin) {
    if (!logoutReason) {
      setLogoutReason("unauthorized");
    }
    return <Navigate to="/signin" replace />;
  }

  return <>{children}</>;
};