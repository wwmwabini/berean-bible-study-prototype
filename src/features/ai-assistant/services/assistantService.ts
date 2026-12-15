import { storage } from '../../../services/storage';
import { AIAgent } from '../types';

const STORAGE_KEY = 'berean_ai_agents_v1';

const INITIAL_AGENTS: AIAgent[] = [
  {
    id: 'agent-1',
    name: 'Berean Research Assistant',
    whatItDoes:
      'Investigates open Bible study questions, cross-references past reflections, and prepares guiding questions for upcoming timetable readings.',
    systemPrompt:
      'You are a careful scriptural research assistant. Cite specific verses, keep explanations grounded in context, and organize findings clearly around the user’s four daily reflection questions.',
    model: 'google/gemini-2.5-flash',
    openrouterKey: '',
    temperature: 0.3,
    maxTokens: 2048,
    tools: [
      'bible_study_logs',
      'research_questions',
      'study_topics',
      'reading_timetable',
    ],
    status: 'active',
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'agent-2',
    name: 'Topic & Timetable Prep Agent',
    whatItDoes:
      'Helps prepare upcoming scheduled reading passages in advance with guiding questions and thematic topic outlines.',
    systemPrompt:
      'Review the scheduled passage and study topics, then propose concise, thought-provoking questions to explore during study.',
    model: 'anthropic/claude-3.7-sonnet',
    openrouterKey: '',
    temperature: 0.5,
    maxTokens: 1500,
    tools: ['study_topics', 'reading_timetable', 'draft_notes'],
    status: 'draft',
    updatedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
];

export const assistantService = {
  loadAgents: () => storage.get<AIAgent[]>(STORAGE_KEY, INITIAL_AGENTS),
  saveAgents: (agents: AIAgent[]) => storage.set(STORAGE_KEY, agents),
};
