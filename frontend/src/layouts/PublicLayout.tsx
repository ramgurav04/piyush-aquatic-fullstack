import React from 'react';
import { PublicFooter } from '@/components/PublicFooter';
import { PublicNavbar } from '@/components/PublicNavbar';

interface PublicLayoutProps {
  children: React.ReactNode;
  mainClassName?: string;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children, mainClassName }) => (
  <div className="site-shell">
    <a className="skip-link" href="#main-content">Skip to main content</a>
    <PublicNavbar />
    <main id="main-content" className={mainClassName}>{children}</main>
    <PublicFooter />
  </div>
);
