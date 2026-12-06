export type Testament = 'Hebrew-Aramaic' | 'Christian Greek';

export type BookCategory =
  | 'Pentateuch'
  | 'Historical'
  | 'Poetic & Wisdom'
  | 'Major Prophets'
  | 'Minor Prophets'
  | 'Gospels & Acts'
  | 'Letters'
  | 'Revelation';

export interface BibleBook {
  id: string;
  order: number;
  name: string;
  shortName: string;
  chapters: number;
  testament: Testament;
  category: BookCategory;
}

export interface CoreReflections {
  aboutJehovah: string;
  bibleMessage: string;
  personalApplication: string;
  helpingOthers: string;
}

export const CORE_REFLECTION_PROMPTS: Array<{
  key: keyof CoreReflections;
  number: string;
  question: string;
  hint: string;
}> = [
  {
    key: 'aboutJehovah',
    number: '01',
    question: 'What does this tell me about Jehovah God?',
    hint: 'Qualities, feelings, standards, or ways He deals with people.',
  },
  {
    key: 'bibleMessage',
    number: '02',
    question: 'How does this section of the Scriptures contribute to the Bible’s message?',
    hint: 'Connection to God’s Kingdom, the sanctification of His name, or His purpose.',
  },
  {
    key: 'personalApplication',
    number: '03',
    question: 'How can I apply this in my life?',
    hint: 'Attitudes, decisions, speech, habits, or worship.',
  },
  {
    key: 'helpingOthers',
    number: '04',
    question: 'How can I use these verses to help others?',
    hint: 'Ministry conversations, encouraging family/friends, or comforting someone.',
  },
];

export interface PreStudyQuestionAnswer {
  id: string;
  question: string;
  answer: string;
}

export interface StudySession {
  id: string;
  date: string; // YYYY-MM-DD
  passage: string;
  bookId?: string;
  chaptersCovered?: number[];
  durationMinutes?: number;
  timetableId?: string;
  reflections: CoreReflections;
  preStudyResponses: PreStudyQuestionAnswer[];
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type QuestionStatus = 'open' | 'researching' | 'answered';

export interface StudyQuestion {
  id: string;
  question: string;
  reference: string;
  bookId?: string;
  topic: string;
  status: QuestionStatus;
  answerNotes: string;
  sourceNotes: string;
  createdAt: string;
  answeredAt?: string;
}

export interface PrepQuestion {
  id: string;
  question: string;
  resolved?: boolean;
}

export interface TimetableEntry {
  id: string;
  scheduledDate: string; // YYYY-MM-DD
  passage: string;
  bookId?: string;
  chaptersPlanned?: number[];
  topicTitle: string;
  prepNotes: string;
  prepQuestions: PrepQuestion[];
  completed: boolean;
  linkedStudyId?: string;
}

export type StudyTopicStatus = 'active' | 'planned' | 'archived';

export interface StudyTopic {
  id: string;
  title: string;
  category: string;
  keyScriptures: string;
  status: StudyTopicStatus;
  summary: string;
  reasoning: string;
  guidingQuestions: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser {
  name: string;
  email: string;
  signedInAt: string;
}

// Map of bookId -> sorted array of chapter numbers read
export type ReadingProgressMap = Record<string, number[]>;

export type NavTab = 'today' | 'topics' | 'timetable' | 'questions' | 'progress';
export type ThemeMode = 'light' | 'dark';
export type ViewLayoutMode = 'grid' | 'list';
