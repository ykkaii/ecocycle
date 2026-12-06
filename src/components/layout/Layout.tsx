import type { ReactNode } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';

interface LayoutProps {
  children: ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  return (
    <div className="min-h-screen flex flex-col bg-milk">
      <Header />
      <main className="ecocycle-main flex-1">{children}</main>
      <Footer />
    </div>
  );
};