import React, { useContext, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { User } from '@/domain/users/user';
import { AuthContext } from './AuthContextValue';
import { AuthProvider } from './AuthContext';

const mocks = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  getCustomerSession: vi.fn(),
  logoutCustomer: vi.fn(),
  login: vi.fn(),
  logout: vi.fn(),
  localLogout: vi.fn(),
}));

vi.mock('@/services', () => ({
  authService: {
    getCurrentUser: mocks.getCurrentUser,
    login: vi.fn(),
    logout: mocks.localLogout,
    signup: vi.fn(),
    updateProfile: vi.fn(),
  },
}));

vi.mock('@/services/apiConfig', () => ({
  apiConfig: { isMockMode: false },
}));

vi.mock('@/services/http/httpManagementAuthService', () => ({
  httpManagementAuthService: {
    getCurrentUser: mocks.getCurrentUser,
    login: mocks.login,
    logout: mocks.logout,
  },
}));

vi.mock('@/services/http/httpCustomerAuthService', () => ({
  httpCustomerAuthService: {
    getSessionUser: mocks.getCustomerSession,
    login: vi.fn(),
    logout: mocks.logoutCustomer,
  },
}));

vi.mock('@/services/http/errorMessage', () => ({
  getServiceErrorMessage: (error: unknown) => error instanceof Error ? error.message : 'Request failed',
}));

const admin: User = {
  id: 'admin-1',
  name: 'Admin',
  email: 'admin@example.com',
  role: 'ADMIN',
};

const staff: User = {
  id: 'staff-1',
  name: 'Staff',
  email: 'staff@example.com',
  role: 'STAFF',
};

const AuthHarness: React.FC = () => {
  const auth = useContext(AuthContext);
  const [message, setMessage] = useState('');
  if (!auth) throw new Error('AuthProvider is required.');

  return <>
    <span data-testid="user-role">{auth.user?.role ?? 'none'}</span>
    <button onClick={() => void auth.authenticate('staff', 'password', {
      management: true,
      requiredRole: 'ADMIN',
    }).catch((error: unknown) => setMessage(error instanceof Error ? error.message : 'Login failed'))}>
      Sign in
    </button>
    <button onClick={() => void auth.logout().catch((error: unknown) => {
      setMessage(error instanceof Error ? error.message : 'Logout failed');
    })}>
      Sign out
    </button>
    <span role="alert">{message}</span>
  </>;
};

beforeEach(() => {
  mocks.getCurrentUser.mockResolvedValue(null);
  mocks.getCustomerSession.mockResolvedValue(null);
  mocks.logoutCustomer.mockResolvedValue(undefined);
  mocks.login.mockResolvedValue(staff);
  mocks.logout.mockResolvedValue(undefined);
  mocks.localLogout.mockResolvedValue(undefined);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('management authentication', () => {
  it('ends a backend session when login returns the wrong role', async () => {
    render(<AuthProvider><AuthHarness /></AuthProvider>);

    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect((await screen.findByRole('alert')).textContent).toContain(
      'This login is restricted to admin role.',
    );
    expect(mocks.logout).toHaveBeenCalledOnce();
    expect(screen.getByTestId('user-role').textContent).toBe('none');
  });

  it('clears local auth state even when backend logout fails', async () => {
    mocks.getCurrentUser.mockResolvedValue(admin);
    mocks.logout.mockRejectedValue(new Error('Backend logout failed'));
    render(<AuthProvider><AuthHarness /></AuthProvider>);

    await waitFor(() => expect(screen.getByTestId('user-role').textContent).toBe('ADMIN'));
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));

    await waitFor(() => expect(screen.getByTestId('user-role').textContent).toBe('none'));
    expect((await screen.findByRole('alert')).textContent).toContain('Backend logout failed');
  });
});
