import { storage } from '../../../services/storage';
import {
  INITIAL_PROGRESS,
  INITIAL_QUESTIONS,
  INITIAL_STUDIES,
  INITIAL_TIMETABLE,
  INITIAL_TOPICS,
} from '../data/seedData';
import {
  ReadingProgressMap,
  StudyQuestion,
  StudySession,
  StudyTopic,
  TimetableEntry,
} from '../types';

const KEYS = {
  studies: 'berean_study_sessions_v1',
  questions: 'berean_study_questions_v1',
  timetable: 'berean_study_timetable_v1',
  topics: 'berean_study_topics_v1',
  progress: 'berean_bible_progress_v1',
};

export const bibleStudyService = {
  loadStudies: () => storage.get<StudySession[]>(KEYS.studies, INITIAL_STUDIES),
  saveStudies: (data: StudySession[]) => storage.set(KEYS.studies, data),

  loadQuestions: () => storage.get<StudyQuestion[]>(KEYS.questions, INITIAL_QUESTIONS),
  saveQuestions: (data: StudyQuestion[]) => storage.set(KEYS.questions, data),

  loadTimetable: () => storage.get<TimetableEntry[]>(KEYS.timetable, INITIAL_TIMETABLE),
  saveTimetable: (data: TimetableEntry[]) => storage.set(KEYS.timetable, data),

  loadTopics: () => storage.get<StudyTopic[]>(KEYS.topics, INITIAL_TOPICS),
  saveTopics: (data: StudyTopic[]) => storage.set(KEYS.topics, data),

  loadProgress: () => storage.get<ReadingProgressMap>(KEYS.progress, INITIAL_PROGRESS),
  saveProgress: (data: ReadingProgressMap) => storage.set(KEYS.progress, data),

  exportSnapshot(payload: {
    studies: StudySession[];
    topics: StudyTopic[];
    questions: StudyQuestion[];
    timetable: TimetableEntry[];
    progress: ReadingProgressMap;
  }) {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            schemaVersion: 2,
            ...payload,
          },
          null,
          2
        ),
      ],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `berean-study-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },
};
