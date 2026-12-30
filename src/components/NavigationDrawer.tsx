import { useEffect } from 'react';
import type { User } from 'firebase/auth';
import { BookOpen, Headphones, Home, Layers, LogOut, PlusCircle, X } from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import type { AppTab, StudyDeck, SubjectId } from '../types/study';
import { SubjectIllustration } from './SubjectIllustrations';

interface NavigationDrawerProps {
  isOpen: boolean;
  user: User | null;
  decks: StudyDeck[];
  activeTab: AppTab;
  onClose: () => void;
  onSelectTab: (tab: AppTab) => void;
  onSelectSubject: (subjectId: SubjectId) => void;
  onLogin: () => void;
  onLogout: () => void;
}

export function NavigationDrawer({
  isOpen,
  user,
  decks,
  activeTab,
  onClose,
  onSelectTab,
  onSelectSubject,
  onLogin,
  onLogout,
}: NavigationDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalCards = decks.reduce((sum, d) => sum + d.cards.length, 0);

  return (
    <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="لیستی مێنوو">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col justify-between border-l border-white/10 bg-[#081229] p-5 shadow-2xl">
        <div className="space-y-6 overflow-y-auto">
          {/* Drawer Header */}
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-white">Xwendn Academy</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="داخستنی مێنوو"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Account Status */}
          <div className="rounded-2xl border border-white/10 bg-[#101c3a] p-4">
            {user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'وێنەی هەژمار'}
                      referrerPolicy="no-referrer"
                      className="h-10 w-10 rounded-full border border-emerald-400/40 object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/20 text-sm font-bold text-emerald-300">
                      {(user.displayName || user.email || 'خ').slice(0, 1)}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">
                      {user.displayName || 'خوێندکار'}
                    </p>
                    <p className="truncate text-xs text-slate-400">{user.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    onClose();
                  }}
                  className="flex w-full min-h-[40px] items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-rose-500/15 hover:text-rose-200"
                >
                  <LogOut className="h-4 w-4" />
                  <span>چوونەدەرەوە</span>
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                <p className="text-xs leading-relaxed text-slate-300">
                  بۆ پاشەکەوتکردنی فلاشکاردەکانت لەسەر هەژمارەکەت، دەتوانیت کەی بتەوێت بە Gmail بچیتە ژوورەوە.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onLogin();
                  }}
                  className="w-full min-h-[42px] rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
                >
                  Login بە Gmail
                </button>
              </div>
            )}
          </div>

          {/* Primary Sections */}
          <nav className="space-y-1.5" aria-label="بەشە سەرەکییەکان">
            <button
              type="button"
              onClick={() => {
                onSelectTab('home');
                onClose();
              }}
              className={`flex w-full min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                activeTab === 'home'
                  ? 'bg-emerald-500/15 text-emerald-200'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Home className="h-4 w-4" />
              <span>سەرەتا</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectTab('create');
                onClose();
              }}
              className={`flex w-full min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                activeTab === 'create'
                  ? 'bg-emerald-500/15 text-emerald-200'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <PlusCircle className="h-4 w-4" />
              <span>درووستکردنی فلاشکارد</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectTab('previous');
                onClose();
              }}
              className={`flex w-full min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                activeTab === 'previous'
                  ? 'bg-emerald-500/15 text-emerald-200'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Layers className="h-4 w-4" />
              <span>فلاشکاردی پێشوو</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectTab('room');
                onClose();
              }}
              className={`flex w-full min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                activeTab === 'room'
                  ? 'bg-emerald-500/15 text-emerald-200'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Headphones className="h-4 w-4" />
              <span>ژووری خوێندن</span>
            </button>
          </nav>

          {/* 7 Subjects Quick Jump */}
          <div className="space-y-2">
            <p className="px-2 text-xs font-semibold text-slate-400">٧ وانەکە</p>
            <div className="space-y-1">
              {SUBJECTS.map((subject) => {
                const count = decks.filter((d) => d.subjectId === subject.id).length;
                return (
                  <button
                    key={subject.id}
                    type="button"
                    onClick={() => {
                      onSelectSubject(subject.id);
                      onClose();
                    }}
                    className="flex w-full min-h-[42px] items-center justify-between rounded-xl px-3 py-2 text-sm text-slate-200 transition hover:bg-white/5"
                  >
                    <span className="flex items-center gap-2.5">
                      <SubjectIllustration subjectId={subject.id} className="h-6 w-6" />
                      <span>{subject.name}</span>
                    </span>
                    <span className="text-xs text-slate-400 tabular-nums">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Summary */}
        <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs text-slate-400 tabular-nums">
          <span className="flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-emerald-400" />
            <span>کۆی بابەتەکان: {decks.length}</span>
          </span>
          <span>کارت: {totalCards}</span>
        </div>
      </aside>
    </div>
  );
}
