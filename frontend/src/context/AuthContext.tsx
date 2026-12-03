import React, { useEffect, useState } from 'react';
import type { User } from '@/domain/users/user';
import { authService } from '@/services';
import { apiConfig } from '@/services/apiConfig';
import { httpManagementAuthService } from '@/services/http/httpManagementAuthService';
import { getServiceErrorMessage } from '@/services/http/errorMessage';
import { AuthContext } from './AuthContextValue';
import type { AuthContextType } from './AuthContextValue';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const stored = authService.getCurrentUser();
    return apiConfig.isMockMode || stored?.role === 'CUSTOMER' ? stored : null;
  });
  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(() => {
    const stored = authService.getCurrentUser();
    return !apiConfig.isMockMode && stored?.role !== 'CUSTOMER';
  });

  useEffect(() => {
    if (apiConfig.isMockMode) return;
    const stored = authService.getCurrentUser();
    if (stored?.role === 'CUSTOMER') return;
    httpManagementAuthService.getCurrentUser()
      .then(setUser)
      .catch((error: unknown) => {
        setUser(null);
        setAuthError(getServiceErrorMessage(error));
      })
      .finally(() => setIsLoading(false));
  }, []);

  const authenticate: AuthContextType['authenticate'] = async (
    identifier,
    password,
    { management, requiredRole } = {},
  ) => {
    setAuthError(null);
    const authenticatedUser = management && !apiConfig.isMockMode
      ? await httpManagementAuthService.login(identifier, password)
      : await authService.login({ email: identifier, password, requiredRole });
    if (requiredRole && authenticatedUser.role !== requiredRole) {
      if (management && !apiConfig.isMockMode) {
        await httpManagementAuthService.logout();
      }
      throw new Error(`This login is restricted to ${requiredRole.toLowerCase()} role.`);
    }
    setUser(authenticatedUser);
    setAuthError(null);
    return authenticatedUser;
  };

  const registerCustomer: AuthContextType['registerCustomer'] = async (input) => {
    const newUser = await authService.signup(input);
    setUser(newUser);
    return newUser;
  };

  const updateProfile: AuthContextType['updateProfile'] = async (changes) => {
    const updated = await authService.updateProfile(changes);
    setUser(updated);
  };

  const logout = async () => {
    try {
      if (!apiConfig.isMockMode && (user?.role === 'ADMIN' || user?.role === 'STAFF')) {
        await httpManagementAuthService.logout();
      }
      await authService.logout();
    } finally {
      setUser(null);
      setAuthError(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authError,
        isAuthenticated: Boolean(user),
        isLoading,
        authenticate,
        registerCustomer,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
