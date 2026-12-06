import React from 'react';
import {
  BookOpen,
  CalendarDays,
  Download,
  HelpCircle,
  Layers,
  Library,
  LogOut,
  Moon,
  Plus,
  Sun,
} from 'lucide-react';
import { AuthUser, NavTab, ThemeMode } from '../types/study';

interface AppShellProps {
  user: AuthUser;
  onSignOut: () => void;
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onQuickQuestion: () => void;
  onNewStudy: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  openQuestionsCount: number;
  activeTopicsCount: number;
  onExportJson: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'today', label: 'Bible Study', mobileLabel: 'Study', icon: BookOpen },
  { id: 'topics', label: 'Study Topics', mobileLabel: 'Topics', icon: Layers },
  { id: 'timetable', label: 'Timetable', mobileLabel: 'Schedule', icon: CalendarDays },
  { id: 'questions', label: 'Questions', mobileLabel: 'Questions', icon: HelpCircle },
  { id: 'progress', label: 'Bible Progress', mobileLabel: 'Progress', icon: Library },
];

export const AppShell: React.FC<AppShellProps> = ({
  user,
  onSignOut,
  activeTab,
  onSelectTab,
  onQuickQuestion,
  onNewStudy,
  theme,
  onToggleTheme,
  openQuestionsCount,
  activeTopicsCount,
  onExportJson,
  children,
}) => {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop Left Sidebar (256px) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 h-screen">
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-indigo-700 dark:bg-indigo-600 flex items-center justify-center text-white shrink-0">
            <BookOpen className="w-3.5 h-3.5" />
          </div>
          <span className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
            Berean Study Log
          </span>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center justify-between text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.id === 'questions' && openQuestionsCount > 0 && (
                  <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                    {openQuestionsCount}
                  </span>
                )}
                {item.id === 'topics' && activeTopicsCount > 0 && (
                  <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                    {activeTopicsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
          <button
            type="button"
            onClick={onNewStudy}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Log Study</span>
          </button>

          <button
            type="button"
            onClick={onQuickQuestion}
            className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <HelpCircle className="w-4 h-4" />
            <span>Jot Question</span>
          </button>

          <div className="pt-2 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="min-h-[40px] px-2.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span>{theme === 'dark' ? 'Daylight' : 'Night'}</span>
            </button>
            <button
              type="button"
              onClick={onExportJson}
              title="Export backup JSON"
              className="min-h-[40px] px-2.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Export</span>
            </button>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                {user.name}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {user.email}
              </div>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sign out"
              title="Sign out"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Compact Sticky Top Bar (48px) */}
      <header className="lg:hidden sticky top-0 z-30 h-12 px-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
        <span className="font-display text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0">
          Berean Study Log
        </span>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="min-h-[44px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onSignOut}
            aria-label="Sign out"
            className="min-h-[44px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300"
          >
            <LogOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onQuickQuestion}
            className="min-h-[36px] px-3 py-1.5 rounded-lg bg-indigo-700 dark:bg-indigo-600 text-white text-xs font-medium flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Question</span>
          </button>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 min-w-0 pb-20 lg:pb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 lg:py-8">
          {children}
        </div>
      </main>

      {/* Mobile Fixed Bottom Thumb-Zone Navigation (56px, 5 items) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
      >
        <div className="grid grid-cols-5 h-14 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`min-h-[44px] h-full flex flex-col items-center justify-center gap-0.5 transition-colors relative ${
                  isActive
                    ? 'text-indigo-700 dark:text-indigo-400 font-semibold'
                    : 'text-slate-500 dark:text-slate-400 font-medium'
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {item.id === 'questions' && openQuestionsCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 font-mono-tabular text-[10px] font-semibold text-indigo-700 dark:text-indigo-400">
                      {openQuestionsCount}
                    </span>
                  )}
                </div>
                <span className="text-[10px] leading-tight whitespace-nowrap">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
