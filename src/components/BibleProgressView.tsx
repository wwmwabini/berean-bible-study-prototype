import React, { useMemo, useState } from 'react';
import { Check, Download, RotateCcw, Search, X } from 'lucide-react';
import { BIBLE_BOOKS, TOTAL_BIBLE_CHAPTERS } from '../data/bibleBooks';
import { BibleBook, ReadingProgressMap, Testament } from '../types/study';

interface BibleProgressViewProps {
  progress: ReadingProgressMap;
  onToggleChapter: (bookId: string, chapter: number) => void;
  onSetBookChapters: (bookId: string, totalChapters: number, markAll: boolean) => void;
  onExportJson: () => void;
  onResetDemoData: () => void;
}

type TestamentFilter = 'all' | Testament;
type CompletionFilter = 'all' | 'in-progress' | 'completed' | 'unread';

export const BibleProgressView: React.FC<BibleProgressViewProps> = ({
  progress,
  onToggleChapter,
  onSetBookChapters,
  onExportJson,
  onResetDemoData,
}) => {
  const [testamentFilter, setTestamentFilter] = useState<TestamentFilter>('all');
  const [statusFilter, setStatusFilter] = useState<CompletionFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeBook, setActiveBook] = useState<BibleBook | null>(null);

  const stats = useMemo(() => {
    let totalRead = 0;
    let otRead = 0;
    let ntRead = 0;
    let otTotal = 0;
    let ntTotal = 0;
    let booksCompleted = 0;

    BIBLE_BOOKS.forEach((book) => {
      const readCount = (progress[book.id] || []).length;
      totalRead += readCount;
      if (readCount >= book.chapters) booksCompleted += 1;
      if (book.testament === 'Hebrew-Aramaic') {
        otTotal += book.chapters;
        otRead += readCount;
      } else {
        ntTotal += book.chapters;
        ntRead += readCount;
      }
    });

    return {
      totalRead,
      totalChapters: TOTAL_BIBLE_CHAPTERS,
      overallPercent: Math.round((totalRead / TOTAL_BIBLE_CHAPTERS) * 100),
      otRead,
      otTotal,
      otPercent: Math.round((otRead / otTotal) * 100),
      ntRead,
      ntTotal,
      ntPercent: Math.round((ntRead / ntTotal) * 100),
      booksCompleted,
    };
  }, [progress]);

  const filteredBooks = useMemo(() => {
    return BIBLE_BOOKS.filter((book) => {
      if (testamentFilter !== 'all' && book.testament !== testamentFilter) return false;
      const readCount = (progress[book.id] || []).length;
      if (statusFilter === 'completed' && readCount < book.chapters) return false;
      if (statusFilter === 'in-progress' && (readCount === 0 || readCount >= book.chapters))
        return false;
      if (statusFilter === 'unread' && readCount > 0) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !book.name.toLowerCase().includes(q) &&
          !book.category.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [testamentFilter, statusFilter, searchQuery, progress]);

  const activeBookReadChapters = activeBook ? progress[activeBook.id] || [] : [];

  const handleMarkNextChapter = (book: BibleBook) => {
    const read = new Set(progress[book.id] || []);
    for (let ch = 1; ch <= book.chapters; ch++) {
      if (!read.has(ch)) {
        onToggleChapter(book.id, ch);
        return;
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
          66-Book Bible Reading Progress
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Tap any book to toggle individual chapters as you read. Studies logged with chapters sync here automatically.
        </p>
      </div>

      {/* Overall & Testament Progress Summary */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Complete Bible Reading
            </div>
            <div className="mt-1 flex items-baseline gap-2.5">
              <span className="font-mono-tabular text-3xl font-semibold text-slate-900 dark:text-slate-100">
                {stats.overallPercent}%
              </span>
              <span className="font-mono-tabular text-sm text-slate-500 dark:text-slate-400">
                {stats.totalRead} / {stats.totalChapters} chapters · {stats.booksCompleted} / 66 books
              </span>
            </div>
          </div>
        </div>

        <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-indigo-700 dark:bg-indigo-500 rounded-full transition-all duration-300"
            style={{ width: `${stats.overallPercent}%` }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                Hebrew-Aramaic Scriptures (39 books)
              </span>
              <span className="font-mono-tabular text-slate-500 dark:text-slate-400">
                {stats.otRead}/{stats.otTotal} ({stats.otPercent}%)
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-slate-700 dark:bg-slate-300 rounded-full transition-all duration-300"
                style={{ width: `${stats.otPercent}%` }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                Christian Greek Scriptures (27 books)
              </span>
              <span className="font-mono-tabular text-slate-500 dark:text-slate-400">
                {stats.ntRead}/{stats.ntTotal} ({stats.ntPercent}%)
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-indigo-600 dark:bg-indigo-400 rounded-full transition-all duration-300"
                style={{ width: `${stats.ntPercent}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/80 overflow-x-auto max-w-full">
            {(
              [
                { id: 'all', label: 'All 66' },
                { id: 'Hebrew-Aramaic', label: 'Hebrew-Aramaic' },
                { id: 'Christian Greek', label: 'Christian Greek' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTestamentFilter(t.id)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  testamentFilter === t.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/80 overflow-x-auto max-w-full">
            {(
              [
                { id: 'all', label: 'Any Status' },
                { id: 'in-progress', label: 'In Progress' },
                { id: 'completed', label: 'Done' },
                { id: 'unread', label: 'Unread' },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStatusFilter(s.id)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === s.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative w-full lg:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Find a Bible book..."
            className="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
          />
        </div>
      </div>

      {/* 66-Book Grid */}
      {filteredBooks.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          No Bible books match the current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredBooks.map((book) => {
            const readCount = (progress[book.id] || []).length;
            const pct = Math.round((readCount / book.chapters) * 100);
            const isComplete = readCount >= book.chapters;

            return (
              <button
                key={book.id}
                type="button"
                onClick={() => setActiveBook(book)}
                className="text-left p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 transition-colors flex flex-col justify-between gap-3 min-h-[96px]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {book.order}. {book.category}
                    </div>
                    <div className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5 flex items-center gap-1.5">
                      <span>{book.name}</span>
                      {isComplete && (
                        <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      )}
                    </div>
                  </div>
                  <div className="font-mono-tabular text-xs font-medium text-slate-600 dark:text-slate-300 shrink-0">
                    {readCount}/{book.chapters}
                  </div>
                </div>

                <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isComplete
                        ? 'bg-emerald-600 dark:bg-emerald-500'
                        : 'bg-indigo-600 dark:bg-indigo-400'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Prototype Data Portability Controls (accessible on mobile as well as desktop) */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Saved locally in browser storage. Export JSON anytime to migrate to your Django/Postgres backend.
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExportJson}
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={onResetDemoData}
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Sample Data</span>
          </button>
        </div>
      </div>

      {/* Chapter Picker Bottom Sheet / Modal */}
      {activeBook && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-slate-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="book-drawer-title"
        >
          <div className="w-full md:max-w-xl bg-white dark:bg-slate-900 border-t md:border border-slate-200 dark:border-slate-800 rounded-t-3xl md:rounded-2xl shadow-2xl max-h-[88vh] flex flex-col">
            <div className="md:hidden pt-3 pb-1 flex justify-center">
              <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
            </div>

            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div>
                <h2
                  id="book-drawer-title"
                  className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100"
                >
                  {activeBook.name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                  {activeBookReadChapters.length} of {activeBook.chapters} chapters read ·{' '}
                  {activeBook.testament}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveBook(null)}
                aria-label="Close chapter tracker"
                className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
              {activeBookReadChapters.length < activeBook.chapters && (
                <button
                  type="button"
                  onClick={() => handleMarkNextChapter(activeBook)}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-medium whitespace-nowrap"
                >
                  Mark Next Chapter
                </button>
              )}
              <button
                type="button"
                onClick={() => onSetBookChapters(activeBook.id, activeBook.chapters, true)}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                Mark All Read
              </button>
              {activeBookReadChapters.length > 0 && (
                <button
                  type="button"
                  onClick={() => onSetBookChapters(activeBook.id, activeBook.chapters, false)}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  Clear Book
                </button>
              )}
            </div>

            <div className="p-5 overflow-y-auto pb-safe">
              <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-8 gap-2">
                {Array.from({ length: activeBook.chapters }, (_, i) => i + 1).map((ch) => {
                  const isRead = activeBookReadChapters.includes(ch);
                  return (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => onToggleChapter(activeBook.id, ch)}
                      aria-pressed={isRead}
                      className={`min-h-[44px] rounded-xl font-mono-tabular text-sm font-medium transition-colors flex items-center justify-center ${
                        isRead
                          ? 'bg-indigo-700 text-white dark:bg-indigo-600'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                    >
                      {ch}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
