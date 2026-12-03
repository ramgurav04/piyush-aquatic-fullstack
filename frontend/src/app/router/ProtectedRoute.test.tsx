import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';

const authState = vi.hoisted(() => ({
  current: {
    user: null,
    isAuthenticated: false,
    isLoading: true,
  },
}));

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => authState.current,
}));

afterEach(cleanup);

const renderAdminRoute = () => render(
  <MemoryRouter initialEntries={['/admin']}>
    <Routes>
      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route path="/admin" element={<p>Admin dashboard</p>} />
      </Route>
      <Route path="/management/login" element={<p>Management sign in</p>} />
    </Routes>
  </MemoryRouter>,
);

describe('ProtectedRoute', () => {
  it('waits for the session check before redirecting', () => {
    authState.current = { user: null, isAuthenticated: false, isLoading: true };
    renderAdminRoute();

    expect(screen.getByRole('status', { name: 'Loading page' })).toBeTruthy();
    expect(screen.queryByText('Management sign in')).toBeNull();
  });

  it('sends unauthenticated management users to management login', () => {
    authState.current = { user: null, isAuthenticated: false, isLoading: false };
    renderAdminRoute();

    expect(screen.getByText('Management sign in')).toBeTruthy();
  });
});
