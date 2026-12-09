import React from 'react';
import { PublicFooter } from '@/components/PublicFooter';
import { PublicNavbar } from '@/components/PublicNavbar';
import { SkipLink } from '@/components/SkipLink';

interface PublicLayoutProps {
  children: React.ReactNode;
  mainClassName?: string;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children, mainClassName }) => (
  <div className="site-shell">
    <SkipLink targetId="main-content" />
    <PublicNavbar />
    <main id="main-content" className={mainClassName} tabIndex={-1}>{children}</main>
    <PublicFooter />
  </div>
);
