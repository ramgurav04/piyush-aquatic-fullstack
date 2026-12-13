
import React from 'react';
import { Moon } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';

export const ThemeToggle: React.FC<{ showLabel?: boolean }> = () => {
  const { toggleTheme } = useTheme();

  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label="Toggle theme"
      onClick={toggleTheme}
    >
      <Moon size={20} fill="currentColor" strokeWidth={2.5} aria-hidden="true" />
    </button>
  );
};
