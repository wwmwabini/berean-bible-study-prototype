import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  Download,
  HelpCircle,
  Layers,
  Library,
  Plus,
} from 'lucide-react';
import { SidebarNavItem } from '../components/common/Sidebar';
import { AiAssistantPage } from '../features/ai-assistant/pages/AiAssistantPage';
import { QuickQuestionModal } from '../features/bible-study/components/QuickQuestionModal';
import { StudyComposerModal } from '../features/bible-study/components/StudyComposerModal';
import { useBibleStudy } from '../features/bible-study/hooks/useBibleStudy';
import { BibleProgressPage } from '../features/bible-study/pages/BibleProgressPage';
import { BibleStudyPage } from '../features/bible-study/pages/BibleStudyPage';
import { QuestionsPage } from '../features/bible-study/pages/QuestionsPage';
import { StudyTopicsPage } from '../features/bible-study/pages/StudyTopicsPage';
import { TimetablePage } from '../features/bible-study/pages/TimetablePage';
import {
  BibleStudySection,
  StudySession,
  TimetableEntry,
} from '../features/bible-study/types';
import { useAuth } from '../hooks/useAuth';
import { MainLayout, MobileTabItem } from '../layouts/MainLayout';
import { AppModuleId } from '../types';
import { LoginPage } from './LoginPage';

function resolveAppFromPath(pathname: string): AppModuleId {
  if (pathname.startsWith('/ai-assistant')) return 'ai-assistant';
  return 'bible-study';
}

const BibleStudyRouterView: React.FC<{
  activeApp: AppModuleId;
  onSelectApp: (app: AppModuleId) => void;
}> = ({ activeApp, onSelectApp }) => {
  const {
    studies,
    questions,
    timetable,
    topics,
    progress,
    toggleChapter,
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
  } = useBibleStudy();

  const [section, setSection] = useState<BibleStudySection>('today');
  const [isQuickQuestionOpen, setIsQuickQuestionOpen] = useState(false);
  const [isStudyComposerOpen, setIsStudyComposerOpen] = useState(false);
  const [editingStudy, setEditingStudy] = useState<StudySession | null>(null);
  const [studyFromTimetable, setStudyFromTimetable] = useState<TimetableEntry | null>(
    null
  );

  const openQuestionsCount = questions.filter((q) => q.status !== 'answered').length;
  const activeTopicsCount = topics.filter((t) => t.status === 'active').length;

  const sidebarItems: SidebarNavItem[] = [
    { id: 'today', label: 'Bible Study', icon: BookOpen },
    { id: 'topics', label: 'Study Topics', icon: Layers, count: activeTopicsCount },
    { id: 'timetable', label: 'Timetable', icon: CalendarDays },
    { id: 'questions', label: 'Questions', icon: HelpCircle, count: openQuestionsCount },
    { id: 'progress', label: 'Bible Progress', icon: Library },
  ];

  const mobileTabs: MobileTabItem[] = [
    { id: 'today', label: 'Study', icon: BookOpen },
    { id: 'topics', label: 'Topics', icon: Layers },
    { id: 'timetable', label: 'Schedule', icon: CalendarDays },
    { id: 'questions', label: 'Questions', icon: HelpCircle, badgeCount: openQuestionsCount },
    { id: 'progress', label: 'Progress', icon: Library },
  ];

  const handleOpenNewStudy = () => {
    setEditingStudy(null);
    setStudyFromTimetable(null);
    setIsStudyComposerOpen(true);
  };

  const handleStartFromTimetable = (entry: TimetableEntry) => {
    setEditingStudy(null);
    setStudyFromTimetable(entry);
    setIsStudyComposerOpen(true);
  };

  const handleEditStudy = (study: StudySession) => {
    setStudyFromTimetable(null);
    setEditingStudy(study);
    setIsStudyComposerOpen(true);
  };

  const handleInlineAddQuestion = (
    questionText: string,
    reference: string,
    bookId?: string
  ) => {
    addQuestion({
      question: questionText,
      reference,
      bookId,
      topic: 'From Study Session',
    });
  };

  const sidebarActionsSlot = (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleOpenNewStudy}
        className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
      >
        <Plus className="w-4 h-4" />
        <span>Log Study</span>
      </button>

      <button
        type="button"
        onClick={() => setIsQuickQuestionOpen(true)}
        className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
      >
        <HelpCircle className="w-4 h-4" />
        <span>Jot Question</span>
      </button>

      <button
        type="button"
        onClick={exportAllJson}
        className="w-full min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Export JSON Backup</span>
      </button>
    </div>
  );

  return (
    <>
      <MainLayout
        activeApp={activeApp}
        onSelectApp={onSelectApp}
        sidebarNavItems={sidebarItems}
        activeNavId={section}
        onSelectNav={(id) => setSection(id as BibleStudySection)}
        sidebarActionsSlot={sidebarActionsSlot}
        mobileTabs={mobileTabs}
        mobileQuickActionLabel="Question"
        onMobileQuickAction={() => setIsQuickQuestionOpen(true)}
      >
        {section === 'today' && (
          <BibleStudyPage
            studies={studies}
            timetable={timetable}
            questions={questions}
            topics={topics}
            progress={progress}
            onStartNewStudy={handleOpenNewStudy}
            onStartFromTimetable={handleStartFromTimetable}
            onEditStudy={handleEditStudy}
            onDeleteStudy={deleteStudy}
            onNavigateSection={setSection}
          />
        )}

        {section === 'topics' && (
          <StudyTopicsPage
            topics={topics}
            onSaveTopic={saveTopic}
            onUpdateTopic={updateTopic}
            onDeleteTopic={deleteTopic}
          />
        )}

        {section === 'timetable' && (
          <TimetablePage
            timetable={timetable}
            onAddEntry={addTimetableEntry}
            onUpdateEntry={updateTimetableEntry}
            onDeleteEntry={deleteTimetableEntry}
            onAddPrepQuestion={addPrepQuestionToTimetable}
            onRemovePrepQuestion={removePrepQuestionFromTimetable}
            onStartStudyFromTimetable={handleStartFromTimetable}
          />
        )}

        {section === 'questions' && (
          <QuestionsPage
            questions={questions}
            onAddQuestion={addQuestion}
            onUpdateQuestion={updateQuestion}
            onDeleteQuestion={deleteQuestion}
          />
        )}

        {section === 'progress' && (
          <BibleProgressPage
            progress={progress}
            onToggleChapter={toggleChapter}
            onSetBookChapters={setBookChapters}
            onExportJson={exportAllJson}
            onResetDemoData={resetDemoData}
          />
        )}
      </MainLayout>

      <QuickQuestionModal
        isOpen={isQuickQuestionOpen}
        onClose={() => setIsQuickQuestionOpen(false)}
        onAdd={addQuestion}
      />

      <StudyComposerModal
        isOpen={isStudyComposerOpen}
        onClose={() => {
          setIsStudyComposerOpen(false);
          setEditingStudy(null);
          setStudyFromTimetable(null);
        }}
        onSave={saveStudy}
        onQuickAddQuestion={handleInlineAddQuestion}
        editingStudy={editingStudy}
        fromTimetable={studyFromTimetable}
      />
    </>
  );
};

export const AppRouter: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [activeApp, setActiveApp] = useState<AppModuleId>(() =>
    resolveAppFromPath(window.location.pathname)
  );

  useEffect(() => {
    const onPopState = () => {
      setActiveApp(resolveAppFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateToApp = (app: AppModuleId) => {
    setActiveApp(app);
    const nextPath = `/${app}`;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
  };

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  if (activeApp === 'ai-assistant') {
    return (
      <MainLayout activeApp={activeApp} onSelectApp={navigateToApp}>
        <AiAssistantPage />
      </MainLayout>
    );
  }

  // Default app right after login: Bible Study (Berean Study Log)
  return (
    <BibleStudyRouterView
      activeApp={activeApp}
      onSelectApp={navigateToApp}
    />
  );
};
