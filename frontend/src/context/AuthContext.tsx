import React, { useEffect, useState } from 'react';
import type { User } from '@/domain/users/user';
import { authService } from '@/services';
import { apiConfig } from '@/services/apiConfig';
import { httpManagementAuthService } from '@/services/http/httpManagementAuthService';
import { httpCustomerAuthService } from '@/services/http/httpCustomerAuthService';
import { getServiceErrorMessage } from '@/services/http/errorMessage';
import { AuthContext } from './AuthContextValue';
import type { AuthContextType } from './AuthContextValue';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => (
    apiConfig.isMockMode ? authService.getCurrentUser() : null
  ));
  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(() => {
    return !apiConfig.isMockMode;
  });

  useEffect(() => {
    if (apiConfig.isMockMode) return;
    let active = true;
    const restoreSession = async () => {
      const customer = await httpCustomerAuthService.getSessionUser();
      return customer ?? httpManagementAuthService.getCurrentUser();
    };
    restoreSession()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch((error: unknown) => {
        if (active) {
          setUser(null);
          setAuthError(getServiceErrorMessage(error));
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const authenticate: AuthContextType['authenticate'] = async (
    identifier,
    password,
    { management, requiredRole, requiredAccountType } = {},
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
    if (requiredAccountType && authenticatedUser.accountType !== requiredAccountType) {
      if (!apiConfig.isMockMode && !management) {
        await httpCustomerAuthService.logout();
      }
      throw new Error(`This login is restricted to ${requiredAccountType.toLowerCase()} customer accounts.`);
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
    return updated;
  };

  const logout = async () => {
    try {
      if (!apiConfig.isMockMode) {
        if (user?.role === 'CUSTOMER') await httpCustomerAuthService.logout();
        else await httpManagementAuthService.logout();
      }
      if (apiConfig.isMockMode) await authService.logout();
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
