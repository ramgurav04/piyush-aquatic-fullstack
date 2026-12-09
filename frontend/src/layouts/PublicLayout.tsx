import React from 'react';
import { PublicFooter } from '@/components/PublicFooter';
import { PublicNavbar } from '@/components/PublicNavbar';

interface PublicLayoutProps {
  children: React.ReactNode;
  mainClassName?: string;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children, mainClassName }) => (
  <div className="site-shell">
    <PublicNavbar />
    <main className={mainClassName}>{children}</main>
    <PublicFooter />
  </div>
);
