'use client';

import { Menu } from 'lucide-react';

export function Header() {
  return (
    <header className="h-16 border-b border-border bg-black/40 backdrop-blur-xl flex items-center justify-between px-4 sticky top-0 z-10 md:hidden">
      <div className="flex items-center space-x-3">
        <button className="p-2 -ml-2 rounded-md hover:bg-white/5 text-muted-foreground">
          <Menu size={20} />
        </button>
        <h1 className="text-lg font-bold text-gradient">Inferlytics</h1>
      </div>
    </header>
  );
}
