import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { PublicNavbar } from './PublicNavbar';
import { ThemeProvider } from '@/context/ThemeProvider';

afterEach(() => {
  cleanup();
  window.localStorage.removeItem('piyush-public-theme');
  delete document.documentElement.dataset.publicTheme;
});

describe('public navbar theme toggle', () => {
  it('switches themes and remembers the selection', () => {
    render(<ThemeProvider><MemoryRouter><PublicNavbar /></MemoryRouter></ThemeProvider>);

    fireEvent.click(screen.getByRole('button', { name: 'Switch to dark theme' }));

    expect(screen.getByRole('button', { name: 'Switch to light theme' }).getAttribute('aria-pressed')).toBe('true');
    expect(document.documentElement.dataset.publicTheme).toBe('dark');
    expect(window.localStorage.getItem('piyush-public-theme')).toBe('dark');
  });
});

describe('public navbar mobile menu', () => {
  it('exposes expanded state and closes on Escape', () => {
    render(<ThemeProvider><MemoryRouter><PublicNavbar /></MemoryRouter></ThemeProvider>);
    const menuButton = screen.getByRole('button', { name: 'Open navigation menu' });

    fireEvent.click(menuButton);
    expect(menuButton.getAttribute('aria-expanded')).toBe('true');

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.getByRole('button', { name: 'Open navigation menu' }).getAttribute('aria-expanded')).toBe('false');
  });

  it('closes after navigating to another route', () => {
    const Location = () => {
      const location = useLocation();
      return <span>{location.pathname}</span>;
    };
    render(<ThemeProvider><MemoryRouter><PublicNavbar /><Location /></MemoryRouter></ThemeProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Open navigation menu' }));
    fireEvent.click(screen.getByRole('link', { name: 'Create account' }));

    expect(screen.getByText('/signup')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Open navigation menu' }).getAttribute('aria-expanded')).toBe('false');
  });
});
