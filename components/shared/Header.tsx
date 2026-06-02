'use client';

import React from 'react';
import { Settings } from 'lucide-react';
import { usePathname } from 'next/navigation';
import Image from 'next/image';

export default function Header() {
  const pathname = usePathname();

  const getPageTitle = () => {
    switch (pathname) {
      case '/softmax-lab':
        return 'Softmax & Temperature Lab';
      case '/sampling-lab':
        return 'Token Sampling Visualizer';
      case '/compare':
        return 'Experiment Compare Dashboard';
      case '/learning':
        return 'AI Engineering Notes';
      default:
        return 'Core Parameters Playground';
    }
  };

  const handleOpenSettings = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('open_api_settings'));
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-panel rounded-none border-t-0 border-x-0 bg-[#020617]/80 backdrop-blur-md px-6 py-4 flex items-center justify-between border-b border-white/5">
      <div className="flex items-center space-x-3">
        <Image
          src="/logo.png"
          alt="Logo"
          width={64}
          height={64}
          className="object-contain flex-shrink-0"
        />
        <div>
          <h1 className="text-lg font-bold bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
            Hyperparameter Playground
          </h1>
          <p className="text-xs text-indigo-400 font-semibold uppercase tracking-wider">
            Interactive LLM Generation Lab & Simulator
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        {/* Active Route Identifier Badge */}
        <span className="hidden md:inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-slate-800 text-indigo-300 border border-indigo-500/10">
          {getPageTitle()}
        </span>

        {/* API Settings Button */}
        <button
          onClick={handleOpenSettings}
          className="flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600/10 text-indigo-300 border border-indigo-500/20 hover:bg-indigo-600 hover:text-white transition-all cursor-pointer"
        >
          <Settings className="h-3.5 w-3.5" />
          <span>API Key Settings</span>
        </button>
      </div>
    </header>
  );
}
