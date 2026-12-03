import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import type { UserRole } from '@/types/user';
import { paths, roleHome } from './paths';
import { RouteLoading } from './RouteLoading';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <RouteLoading />;
  }

  if (!isAuthenticated || !user) {
    const managementRoute = allowedRoles.some((role) => role === 'ADMIN' || role === 'STAFF');
    return <Navigate
      to={managementRoute ? paths.managementLogin : paths.login}
      state={{ from: location }}
      replace
    />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={roleHome(user.role)} replace />;
  }

  return <Outlet />;
};
