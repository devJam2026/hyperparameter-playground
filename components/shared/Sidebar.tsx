'use client';

import React from 'react';
import { SlidersHorizontal, Cpu, Layers, Columns, BookOpen, ChevronRight, BarChart3 } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    {
      name: 'Playground',
      path: '/',
      icon: SlidersHorizontal,
      description: 'Core parameters',
    },
    {
      name: 'Softmax Lab',
      path: '/softmax-lab',
      icon: Cpu,
      description: 'Logits to probabilities',
    },
    {
      name: 'Sampling Lab',
      path: '/sampling-lab',
      icon: Layers,
      description: 'Top-K & Top-P math',
    },
    {
      name: 'Compare View',
      path: '/compare',
      icon: Columns,
      description: 'Side-by-side run test',
    },
    {
      name: 'Analytics',
      path: '/analytics',
      icon: BarChart3,
      description: 'Linguistic evaluations',
    },
    {
      name: 'Learning Hub',
      path: '/learning',
      icon: BookOpen,
      description: 'Interview prep',
    },
  ];

  return (
    <aside className="w-full md:w-64 flex-shrink-0 glass-panel rounded-none border-y-0 border-l-0 border-r bg-[#030712]/50 border-white/5 flex flex-col justify-between py-6">
      <div className="space-y-6">
        <div className="px-6">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            Navigational Modules
          </p>
        </div>

        <nav className="space-y-1.5 px-3">
          {navItems.map((item) => {
            const isActive = pathname === item.path;
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.path}
                className={`group flex items-center justify-between px-3.5 py-3 rounded-xl transition-all cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600/15 border border-indigo-500/20 text-white shadow-inner shadow-indigo-600/5'
                    : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <div className="flex items-center space-x-3.5">
                  <div
                    className={`p-1.5 rounded-lg transition-colors ${
                      isActive ? 'bg-indigo-600/20 text-indigo-400' : 'bg-slate-900 text-slate-500 group-hover:text-slate-300'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold tracking-wide">{item.name}</p>
                    <p className="text-[9px] text-slate-500 group-hover:text-slate-400 font-medium">
                      {item.description}
                    </p>
                  </div>
                </div>
                <ChevronRight
                  className={`h-3 w-3 transition-transform ${
                    isActive ? 'text-indigo-400 translate-x-0.5' : 'text-slate-600 group-hover:text-slate-400 group-hover:translate-x-0.5'
                  }`}
                />
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
