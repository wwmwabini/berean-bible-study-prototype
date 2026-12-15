export type AgentStatus = 'active' | 'paused' | 'draft';

export interface AgentToolOption {
  id: string;
  name: string;
  description: string;
  category: 'Bible Study' | 'Utilities';
}

export const AVAILABLE_AGENT_TOOLS: AgentToolOption[] = [
  {
    id: 'bible_study_logs',
    name: 'Bible Study Logs',
    description: 'Read past study sessions, notes, and 4-question reflections.',
    category: 'Bible Study',
  },
  {
    id: 'research_questions',
    name: 'Research Questions Queue',
    description: 'Inspect open questions and draft research findings.',
    category: 'Bible Study',
  },
  {
    id: 'study_topics',
    name: 'Study Topics & Reasoning',
    description: 'Access thematic outlines, key scriptures, and reasoning notes.',
    category: 'Bible Study',
  },
  {
    id: 'reading_timetable',
    name: 'Reading Timetable',
    description: 'View upcoming scheduled passages and prepare guiding questions.',
    category: 'Bible Study',
  },
  {
    id: 'bible_progress',
    name: '66-Book Chapter Progress',
    description: 'Check completed chapters and reading pace across the Bible.',
    category: 'Bible Study',
  },
  {
    id: 'web_search',
    name: 'Web & Reference Search',
    description: 'Look up historical context, geography, and linguistic notes.',
    category: 'Utilities',
  },
  {
    id: 'draft_notes',
    name: 'Draft Study Notes',
    description: 'Create draft outlines and summaries for manual review.',
    category: 'Utilities',
  },
];

export const OPENROUTER_MODEL_SUGGESTIONS: string[] = [
  'google/gemini-2.5-flash',
  'google/gemini-2.5-pro',
  'anthropic/claude-3.7-sonnet',
  'openai/gpt-4o',
  'openai/gpt-4o-mini',
  'deepseek/deepseek-r1',
  'meta-llama/llama-3.3-70b-instruct',
];

export interface AIAgent {
  id: string;
  name: string;
  whatItDoes: string;
  systemPrompt: string;
  model: string;
  openrouterKey: string;
  temperature: number;
  maxTokens: number;
  tools: string[];
  status: AgentStatus;
  updatedAt: string;
}
