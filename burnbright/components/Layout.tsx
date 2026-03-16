
import React from 'react';

export const Header: React.FC = () => (
  <header className="border-b border-slate-900 py-6 px-8 flex justify-between items-center bg-black backdrop-blur-md sticky top-0 z-50">
    <div className="flex items-center gap-3">
      {/* The minimal pop of blue for the brand "Blue Dot" */}
      <div className="w-3 h-3 bg-sky-400 rounded-full animate-pulse shadow-[0_0_10px_rgba(56,189,248,0.5)]"></div>
      <h1 className="font-brand text-2xl font-bold tracking-tight bg-gradient-to-r from-lime-400 to-white bg-clip-text text-transparent">
        BurnBright
      </h1>
    </div>
    <div className="text-slate-500 text-sm font-light hidden sm:block italic">
      Velocity & Burn Calculator — <span className="text-slate-300">Systems Thinking</span>
    </div>
  </header>
);

export const Container: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    {children}
  </main>
);

export const Card: React.FC<{ title?: string; children: React.ReactNode; className?: string }> = ({ title, children, className = "" }) => (
  <div className={`bg-slate-950 border border-slate-900 rounded-2xl p-6 shadow-2xl ${className}`}>
    {title && <h3 className="font-brand text-lg font-medium text-white mb-4 flex items-center gap-2">{title}</h3>}
    {children}
  </div>
);
