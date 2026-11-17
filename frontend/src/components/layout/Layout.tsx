import * as React from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { Toaster } from 'sonner';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="relative flex min-h-screen flex-col bg-[#070D24] text-slate-100 overflow-x-hidden selection:bg-red-600 selection:text-white">
      {/* Ambient Floating Glow Orbs (Atmospheric Navy/Red/Blue) */}
      <div className="ambient-glow-container" aria-hidden="true">
        <div className="glow-orb glow-orb-1" />
        <div className="glow-orb glow-orb-2" />
        <div className="glow-orb glow-orb-3" />
        <div className="glow-orb glow-orb-4" />
      </div>

      {/* Main Content Layers */}
      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
      </div>

      <Toaster
        position="top-right"
        richColors
        toastOptions={{
          style: {
            background: 'rgba(13, 22, 53, 0.95)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            color: '#F8FAFC',
          },
        }}
      />
    </div>
  );
};
