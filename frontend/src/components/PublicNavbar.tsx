import React, { useEffect, useState } from 'react';
import { Fish, Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { ThemeToggle } from './ThemeToggle';

export const PublicNavbar: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setMenuOpen(false), [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);

  return (
    <header className="public-nav">
      <Link to="/" className="brand" aria-label="Piyush Aquatic home">
        <span className="brand-mark"><Fish size={23} /></span>
        <span>Piyush <b>Aquatic</b><small>Dabhil · Ratnagiri</small></span>
      </Link>
      <button
        className="mobile-menu"
        type="button"
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={menuOpen}
        aria-controls="public-navigation"
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? <X size={21} /> : <Menu size={21} />}
      </button>
      <nav id="public-navigation" className={menuOpen ? 'public-links open' : 'public-links'} aria-label="Main navigation">
        <Link to="/#collection" onClick={() => setMenuOpen(false)}>Collection</Link>
        <Link to="/#process" onClick={() => setMenuOpen(false)}>How it works</Link>
        <Link to="/#about" onClick={() => setMenuOpen(false)}>Our farm</Link>
        <Link to="/#enquiry" onClick={() => setMenuOpen(false)}>Enquire</Link>
        <ThemeToggle showLabel />
        <Link to="/login" onClick={() => setMenuOpen(false)}>Login</Link>
        <Link to="/signup" className="nav-cta" onClick={() => setMenuOpen(false)}>Create account</Link>
      </nav>
    </header>
  );
};
