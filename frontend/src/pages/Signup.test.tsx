import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@/context/ThemeProvider';
import { Signup } from './Signup';

const mocks = vi.hoisted(() => ({ registerCustomer: vi.fn() }));

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({ registerCustomer: mocks.registerCustomer }),
}));

vi.mock('../services/apiConfig', () => ({
  apiConfig: { isMockMode: false },
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  window.localStorage.clear();
});

describe('customer signup in API mode', () => {
  it('submits registration without storing credentials in browser storage', async () => {
    mocks.registerCustomer.mockResolvedValue({ id: 'customer-1', role: 'CUSTOMER' });
    render(
      <ThemeProvider>
        <MemoryRouter><Signup /></MemoryRouter>
      </ThemeProvider>,
    );

    fireEvent.change(screen.getByPlaceholderText('Your name'), { target: { value: 'Riya Shah' } });
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), { target: { value: 'RIYA@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('+91'), { target: { value: '+91 9876543210' } });
    fireEvent.change(screen.getByPlaceholderText('At least 8 characters'), { target: { value: 'StrongPass123' } });
    fireEvent.change(screen.getByPlaceholderText('Repeat password'), { target: { value: 'StrongPass123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create customer account' }));

    await vi.waitFor(() => expect(mocks.registerCustomer).toHaveBeenCalledOnce());
    expect(mocks.registerCustomer).toHaveBeenCalledWith({
      name: 'Riya Shah',
      email: 'RIYA@example.com',
      phone: '+91 9876543210',
      password: 'StrongPass123',
      accountType: 'INDIVIDUAL',
    });
    expect(window.localStorage.getItem('user_session')).toBeNull();
    expect(window.localStorage.getItem('piyush_aquatic_user_session')).toBeNull();
    expect(screen.getByText(/securely hashed by the farm API/i)).toBeTruthy();
  });
});
