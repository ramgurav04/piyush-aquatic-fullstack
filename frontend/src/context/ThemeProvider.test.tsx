import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from './ThemeProvider';
import { ThemeToggle } from '@/components/ThemeToggle';

afterEach(() => {
  cleanup();
  window.localStorage.removeItem('piyush-public-theme');
  delete document.documentElement.dataset.publicTheme;
  document.documentElement.style.removeProperty('color-scheme');
  vi.unstubAllGlobals();
});

describe('app theme', () => {
  it('uses the system preference before a selection and persists a user override', () => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })));
    render(<ThemeProvider><ThemeToggle /></ThemeProvider>);

    expect(document.documentElement.dataset.publicTheme).toBe('dark');
    fireEvent.click(screen.getByRole('button', { name: 'Switch to light theme' }));

    expect(document.documentElement.dataset.publicTheme).toBe('light');
    expect(document.documentElement.style.colorScheme).toBe('light');
    expect(window.localStorage.getItem('piyush-public-theme')).toBe('light');
  });

  it('restores a saved theme and renders the matching accessible toggle state', () => {
    window.localStorage.setItem('piyush-public-theme', 'dark');
    render(<ThemeProvider><ThemeToggle showLabel /></ThemeProvider>);

    expect(screen.getByRole('button', { name: 'Switch to light theme' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByText('Light mode')).toBeTruthy();
    expect(document.documentElement.dataset.publicTheme).toBe('dark');
  });
});
