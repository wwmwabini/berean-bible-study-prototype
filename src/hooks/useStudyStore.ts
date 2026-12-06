import { useEffect, useState } from 'react';
import {
  INITIAL_PROGRESS,
  INITIAL_QUESTIONS,
  INITIAL_STUDIES,
  INITIAL_TIMETABLE,
  INITIAL_TOPICS,
} from '../data/seedData';
import {
  AuthUser,
  ReadingProgressMap,
  StudyQuestion,
  StudySession,
  StudyTopic,
  ThemeMode,
  TimetableEntry,
} from '../types/study';

const STORAGE_KEYS = {
  studies: 'berean_study_sessions_v1',
  questions: 'berean_study_questions_v1',
  timetable: 'berean_study_timetable_v1',
  topics: 'berean_study_topics_v1',
  progress: 'berean_bible_progress_v1',
  theme: 'berean_theme_mode_v1',
  auth: 'berean_auth_user_v1',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useStudyStore() {
  const [user, setUser] = useState<AuthUser | null>(() =>
    loadFromStorage<AuthUser | null>(STORAGE_KEYS.auth, null)
  );
  const [studies, setStudies] = useState<StudySession[]>(() =>
    loadFromStorage<StudySession[]>(STORAGE_KEYS.studies, INITIAL_STUDIES)
  );
  const [questions, setQuestions] = useState<StudyQuestion[]>(() =>
    loadFromStorage<StudyQuestion[]>(STORAGE_KEYS.questions, INITIAL_QUESTIONS)
  );
  const [timetable, setTimetable] = useState<TimetableEntry[]>(() =>
    loadFromStorage<TimetableEntry[]>(STORAGE_KEYS.timetable, INITIAL_TIMETABLE)
  );
  const [topics, setTopics] = useState<StudyTopic[]>(() =>
    loadFromStorage<StudyTopic[]>(STORAGE_KEYS.topics, INITIAL_TOPICS)
  );
  const [progress, setProgress] = useState<ReadingProgressMap>(() =>
    loadFromStorage<ReadingProgressMap>(STORAGE_KEYS.progress, INITIAL_PROGRESS)
  );
  const [theme, setTheme] = useState<ThemeMode>(() =>
    loadFromStorage<ThemeMode>(STORAGE_KEYS.theme, 'light')
  );

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(STORAGE_KEYS.auth, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEYS.auth);
      }
    } catch {
      // Ignore quota errors
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.studies, JSON.stringify(studies));
    } catch {
      // Ignore quota errors
    }
  }, [studies]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.questions, JSON.stringify(questions));
    } catch {
      // Ignore quota errors
    }
  }, [questions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.timetable, JSON.stringify(timetable));
    } catch {
      // Ignore quota errors
    }
  }, [timetable]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.topics, JSON.stringify(topics));
    } catch {
      // Ignore quota errors
    }
  }, [topics]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(progress));
    } catch {
      // Ignore quota errors
    }
  }, [progress]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
    } catch {
      // Ignore quota errors
    }
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // --- Auth actions (prototype local session) ---
  const signIn = (email: string, name?: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const derivedName =
      name?.trim() ||
      cleanEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase()) ||
      'Student';
    setUser({
      email: cleanEmail,
      name: derivedName,
      signedInAt: new Date().toISOString(),
    });
  };

  const signOut = () => {
    setUser(null);
  };

  // --- Progress actions ---
  const markChaptersRead = (bookId: string, chapters: number[], markAsRead = true) => {
    setProgress((prev) => {
      const existing = new Set(prev[bookId] || []);
      chapters.forEach((ch) => {
        if (markAsRead) existing.add(ch);
        else existing.delete(ch);
      });
      const sorted = Array.from(existing).sort((a, b) => a - b);
      const next = { ...prev };
      if (sorted.length === 0) {
        delete next[bookId];
      } else {
        next[bookId] = sorted;
      }
      return next;
    });
  };

  const toggleChapter = (bookId: string, chapter: number) => {
    const existing = progress[bookId] || [];
    const isRead = existing.includes(chapter);
    markChaptersRead(bookId, [chapter], !isRead);
  };

  const setBookChapters = (bookId: string, totalChapters: number, markAll: boolean) => {
    if (!markAll) {
      setProgress((prev) => {
        const next = { ...prev };
        delete next[bookId];
        return next;
      });
      return;
    }
    const all = Array.from({ length: totalChapters }, (_, i) => i + 1);
    setProgress((prev) => ({ ...prev, [bookId]: all }));
  };

  // --- Study session actions ---
  const saveStudy = (
    sessionInput: Omit<StudySession, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
  ) => {
    const now = new Date().toISOString();
    const savedId = sessionInput.id || `study-${Date.now()}`;

    setStudies((prev) => {
      if (sessionInput.id && prev.some((s) => s.id === sessionInput.id)) {
        return prev.map((s) =>
          s.id === sessionInput.id
            ? { ...s, ...sessionInput, id: s.id, updatedAt: now }
            : s
        );
      }
      const newStudy: StudySession = {
        ...sessionInput,
        id: savedId,
        createdAt: now,
        updatedAt: now,
      };
      return [newStudy, ...prev];
    });

    if (sessionInput.timetableId) {
      setTimetable((prev) =>
        prev.map((item) =>
          item.id === sessionInput.timetableId
            ? { ...item, completed: true, linkedStudyId: savedId }
            : item
        )
      );
    }

    if (sessionInput.bookId && sessionInput.chaptersCovered && sessionInput.chaptersCovered.length > 0) {
      markChaptersRead(sessionInput.bookId, sessionInput.chaptersCovered, true);
    }

    return savedId;
  };

  const deleteStudy = (id: string) => {
    setStudies((prev) => prev.filter((s) => s.id !== id));
    setTimetable((prev) =>
      prev.map((t) => (t.linkedStudyId === id ? { ...t, completed: false, linkedStudyId: undefined } : t))
    );
  };

  // --- Research Question actions ---
  const addQuestion = (
    input: Omit<StudyQuestion, 'id' | 'createdAt' | 'status' | 'answerNotes' | 'sourceNotes'> &
      Partial<Pick<StudyQuestion, 'status' | 'answerNotes' | 'sourceNotes'>>
  ) => {
    const newQ: StudyQuestion = {
      id: `q-${Date.now()}`,
      question: input.question.trim(),
      reference: input.reference.trim(),
      bookId: input.bookId,
      topic: input.topic.trim() || 'General Study',
      status: input.status || 'open',
      answerNotes: input.answerNotes || '',
      sourceNotes: input.sourceNotes || '',
      createdAt: new Date().toISOString(),
      answeredAt: input.status === 'answered' ? new Date().toISOString() : undefined,
    };
    setQuestions((prev) => [newQ, ...prev]);
    return newQ;
  };

  const updateQuestion = (id: string, patch: Partial<StudyQuestion>) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== id) return q;
        const nextStatus = patch.status ?? q.status;
        return {
          ...q,
          ...patch,
          answeredAt:
            nextStatus === 'answered'
              ? q.answeredAt || new Date().toISOString()
              : patch.status
              ? undefined
              : q.answeredAt,
        };
      })
    );
  };

  const deleteQuestion = (id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  // --- Study Topic actions ---
  const saveTopic = (
    topicInput: Omit<StudyTopic, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
  ) => {
    const now = new Date().toISOString();
    const id = topicInput.id || `topic-${Date.now()}`;

    setTopics((prev) => {
      if (topicInput.id && prev.some((t) => t.id === topicInput.id)) {
        return prev.map((t) =>
          t.id === topicInput.id
            ? { ...t, ...topicInput, id: t.id, updatedAt: now }
            : t
        );
      }
      const created: StudyTopic = {
        ...topicInput,
        id,
        createdAt: now,
        updatedAt: now,
      };
      return [created, ...prev];
    });
    return id;
  };

  const updateTopic = (id: string, patch: Partial<StudyTopic>) => {
    const now = new Date().toISOString();
    setTopics((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...patch, updatedAt: now } : t))
    );
  };

  const deleteTopic = (id: string) => {
    setTopics((prev) => prev.filter((t) => t.id !== id));
  };

  // --- Timetable actions ---
  const addTimetableEntry = (entry: Omit<TimetableEntry, 'id'>) => {
    const newEntry: TimetableEntry = {
      ...entry,
      id: `tt-${Date.now()}`,
    };
    setTimetable((prev) =>
      [...prev, newEntry].sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate))
    );
    return newEntry;
  };

  const updateTimetableEntry = (id: string, patch: Partial<TimetableEntry>) => {
    setTimetable((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, ...patch } : item))
        .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate))
    );
  };

  const deleteTimetableEntry = (id: string) => {
    setTimetable((prev) => prev.filter((item) => item.id !== id));
  };

  const addPrepQuestionToTimetable = (timetableId: string, questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;
    setTimetable((prev) =>
      prev.map((item) =>
        item.id === timetableId
          ? {
              ...item,
              prepQuestions: [
                ...item.prepQuestions,
                { id: `pq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, question: trimmed },
              ],
            }
          : item
      )
    );
  };

  const removePrepQuestionFromTimetable = (timetableId: string, prepQuestionId: string) => {
    setTimetable((prev) =>
      prev.map((item) =>
        item.id === timetableId
          ? {
              ...item,
              prepQuestions: item.prepQuestions.filter((pq) => pq.id !== prepQuestionId),
            }
          : item
      )
    );
  };

  const exportAllJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      schemaVersion: 2,
      studies,
      topics,
      questions,
      timetable,
      progress,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `berean-study-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const resetDemoData = () => {
    setStudies(INITIAL_STUDIES);
    setQuestions(INITIAL_QUESTIONS);
    setTimetable(INITIAL_TIMETABLE);
    setTopics(INITIAL_TOPICS);
    setProgress(INITIAL_PROGRESS);
  };

  return {
    user,
    signIn,
    signOut,
    studies,
    questions,
    timetable,
    topics,
    progress,
    theme,
    toggleTheme,
    toggleChapter,
    markChaptersRead,
    setBookChapters,
    saveStudy,
    deleteStudy,
    addQuestion,
    updateQuestion,
    deleteQuestion,
    saveTopic,
    updateTopic,
    deleteTopic,
    addTimetableEntry,
    updateTimetableEntry,
    deleteTimetableEntry,
    addPrepQuestionToTimetable,
    removePrepQuestionFromTimetable,
    exportAllJson,
    resetDemoData,
  };
}
