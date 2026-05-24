'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { signOutAction } from '@/app/(auth)/actions';
import AIPanel from '@/components/ai/AIPanel';
import {
  LayoutDashboard,
  CheckSquare,
  Flame,
  BookOpen,
  Settings,
  Sparkles,
  LogOut,
  ChevronRight,
  BarChart3,
} from 'lucide-react';

interface AppShellProps {
  userEmail: string;
  initialAiCallsToday: number;
  children: React.ReactNode;
}

export default function AppShell({ userEmail, initialAiCallsToday, children }: AppShellProps) {
  const pathname = usePathname();
  const [isAiOpen, setIsAiOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Tasks', href: '/tasks', icon: CheckSquare },
    { name: 'Habits', href: '/habits', icon: Flame },
    { name: 'Journal', href: '/journal', icon: BookOpen },
    { name: 'Analytics', href: '/analytics', icon: BarChart3 },
    { name: 'Settings', href: '/settings', icon: Settings },
  ];

  return (
    <div className="min-h-dvh flex flex-col bg-white text-slate-900 font-sans">
      {/* Top Banner for Mobile Sparkles Toggle */}
      <div className="sm:hidden flex h-14 items-center justify-between border-b border-slate-200 px-4 bg-white sticky top-0 z-20">
        <span className="text-[15px] font-medium text-slate-900 tracking-tight">Prodify</span>
        <button
          onClick={() => setIsAiOpen(!isAiOpen)}
          className={cn(
            "p-2 rounded-[6px] border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer",
            isAiOpen && "bg-indigo-50 text-indigo-600 border-indigo-200"
          )}
          aria-label="Toggle AI panel"
        >
          <Sparkles className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-1 relative">
        {/* Desktop Left Sidebar */}
        <aside className="hidden sm:flex flex-col fixed left-0 top-0 bottom-0 w-[240px] bg-white border-r border-slate-200 z-30">
          {/* Brand header */}
          <div className="h-16 flex items-center px-6 border-b border-slate-100">
            <span className="text-[15px] font-medium text-slate-900 tracking-tight">Prodify</span>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 px-3 py-4 space-y-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "flex items-center h-9 px-3 rounded-[6px] text-[13px] font-medium transition-colors focus:outline-none focus:ring-1 focus:ring-indigo-500",
                    isActive
                      ? "bg-indigo-50 text-indigo-600"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  )}
                >
                  <Icon className="w-4 h-4 mr-2.5 shrink-0" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Footer User Block */}
          <div className="p-4 border-t border-slate-100 space-y-3">
            <div className="px-3">
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">Account</p>
              <p className="text-[12px] text-slate-500 truncate" title={userEmail}>
                {userEmail}
              </p>
            </div>
            
            <form action={signOutAction} className="px-3">
              <button
                type="submit"
                className="flex items-center justify-between w-full h-8 px-2.5 text-[12px] text-slate-500 hover:bg-slate-50 hover:text-slate-900 border border-slate-200 rounded-[6px] transition-colors focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              >
                <span>Sign out</span>
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className={cn("flex-1 flex flex-col min-w-0 sm:ml-[240px] transition-all duration-200", isAiOpen && "sm:mr-[320px]")}>
          <div className="flex-1 p-6 sm:p-8 pb-24 sm:pb-8 flex relative">
            <div className="flex-1 min-w-0 flex flex-col justify-between">
              <div className="flex-1">
                {children}
              </div>
              <footer className="mt-12 pt-6 border-t border-slate-100 flex flex-wrap gap-x-6 gap-y-2 text-[11px] text-slate-400 font-medium select-none">
                <Link href="/terms" className="hover:text-indigo-500 transition-colors">Terms of Service</Link>
                <Link href="/privacy" className="hover:text-indigo-500 transition-colors">Privacy Policy</Link>
                <Link href="/ai-disclosure" className="hover:text-indigo-500 transition-colors">AI Disclosure</Link>
                <Link href="/settings/data" className="hover:text-indigo-500 transition-colors">Your Data Controls</Link>
                <span className="sm:ml-auto text-slate-300">© {new Date().getFullYear()} Prodify</span>
              </footer>
            </div>

            {/* AI Toggle Tab (Desktop Float) */}
            <div className="hidden sm:block fixed right-0 top-1/2 -translate-y-1/2 z-40">
              <button
                onClick={() => setIsAiOpen(!isAiOpen)}
                className={cn(
                  "flex items-center justify-center w-10 h-10 bg-white border border-slate-200 border-r-0 rounded-l-[6px] text-slate-600 hover:bg-slate-50 focus:outline-none focus:ring-1 focus:ring-indigo-500 shadow-none cursor-pointer transition-colors",
                  isAiOpen && "text-indigo-600 bg-indigo-50 border-indigo-200"
                )}
                title="Toggle AI Productivity Assistant"
              >
                <Sparkles className="w-4 h-4" />
              </button>
            </div>

            {/* Right Collapsible AI Panel Slot (Desktop) */}
            <aside
              className={cn(
                "hidden sm:flex flex-col fixed right-0 top-0 bottom-0 w-[320px] bg-white border-l border-slate-200 z-30 transition-transform duration-200 transform translate-x-full",
                isAiOpen && "translate-x-0"
              )}
            >
              <div className="h-16 flex items-center justify-between px-6 border-b border-slate-100 shrink-0">
                <span className="text-[13px] font-medium text-slate-900 tracking-tight flex items-center">
                  <Sparkles className="w-4 h-4 text-indigo-500 mr-2" />
                  AI Assistant
                </span>
                <button
                  onClick={() => setIsAiOpen(false)}
                  className="p-1 rounded-[6px] border border-slate-200 text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              
              <div className="flex-1 overflow-hidden p-6">
                <AIPanel initialCallsToday={initialAiCallsToday} />
              </div>
            </aside>
          </div>
        </main>
      </div>

      {/* Mobile Right Sidebar Drawer (Overlay) */}
      {isAiOpen && (
        <div className="sm:hidden fixed inset-0 z-40 flex justify-end">
          {/* Backdrop */}
          <div
            onClick={() => setIsAiOpen(false)}
            className="fixed inset-0 bg-slate-900 bg-opacity-10"
          />
          {/* Drawer Panel */}
          <aside className="relative w-[280px] h-full bg-white border-l border-slate-200 flex flex-col p-6 z-50 animate-slide-in">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 shrink-0">
              <span className="text-[13px] font-medium text-slate-900 flex items-center">
                <Sparkles className="w-4 h-4 text-indigo-500 mr-2" />
                AI Assistant
              </span>
              <button
                onClick={() => setIsAiOpen(false)}
                className="p-1 rounded-[6px] border border-slate-200 text-slate-400 hover:text-slate-655 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            
            <div className="flex-1 overflow-hidden py-4">
              <AIPanel initialCallsToday={initialAiCallsToday} />
            </div>
          </aside>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (< 640px) */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-slate-200 z-30 flex justify-around items-center">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center flex-1 h-full text-[10px] font-medium transition-colors",
                isActive
                  ? "text-indigo-600"
                  : "text-slate-500 hover:text-slate-900"
              )}
            >
              <Icon className={cn("w-5 h-5 mb-1", isActive ? "text-indigo-600" : "text-slate-400")} />
              {item.name}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
