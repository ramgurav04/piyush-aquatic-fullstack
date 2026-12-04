import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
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
