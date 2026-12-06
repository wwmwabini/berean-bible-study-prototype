/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AppShell } from './components/AppShell';
import { BibleProgressView } from './components/BibleProgressView';
import { LoginPage } from './components/LoginPage';
import { QuestionsView } from './components/QuestionsView';
import { QuickQuestionModal } from './components/QuickQuestionModal';
import { StudyComposerModal } from './components/StudyComposerModal';
import { StudyTopicsView } from './components/StudyTopicsView';
import { TimetableView } from './components/TimetableView';
import { TodayStudyView } from './components/TodayStudyView';
import { useStudyStore } from './hooks/useStudyStore';
import { NavTab, StudySession, TimetableEntry } from './types/study';

export default function App() {
  const {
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
  } = useStudyStore();

  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [isQuickQuestionOpen, setIsQuickQuestionOpen] = useState(false);
  const [isStudyComposerOpen, setIsStudyComposerOpen] = useState(false);
  const [editingStudy, setEditingStudy] = useState<StudySession | null>(null);
  const [studyFromTimetable, setStudyFromTimetable] = useState<TimetableEntry | null>(null);

  if (!user) {
    return (
      <LoginPage
        onSignIn={signIn}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  const openQuestionsCount = questions.filter((q) => q.status !== 'answered').length;
  const activeTopicsCount = topics.filter((t) => t.status === 'active').length;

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

  return (
    <>
      <AppShell
        user={user}
        onSignOut={signOut}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onQuickQuestion={() => setIsQuickQuestionOpen(true)}
        onNewStudy={handleOpenNewStudy}
        theme={theme}
        onToggleTheme={toggleTheme}
        openQuestionsCount={openQuestionsCount}
        activeTopicsCount={activeTopicsCount}
        onExportJson={exportAllJson}
      >
        {activeTab === 'today' && (
          <TodayStudyView
            studies={studies}
            timetable={timetable}
            questions={questions}
            topics={topics}
            progress={progress}
            onStartNewStudy={handleOpenNewStudy}
            onStartFromTimetable={handleStartFromTimetable}
            onEditStudy={handleEditStudy}
            onDeleteStudy={deleteStudy}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'topics' && (
          <StudyTopicsView
            topics={topics}
            onSaveTopic={saveTopic}
            onUpdateTopic={updateTopic}
            onDeleteTopic={deleteTopic}
          />
        )}

        {activeTab === 'timetable' && (
          <TimetableView
            timetable={timetable}
            onAddEntry={addTimetableEntry}
            onUpdateEntry={updateTimetableEntry}
            onDeleteEntry={deleteTimetableEntry}
            onAddPrepQuestion={addPrepQuestionToTimetable}
            onRemovePrepQuestion={removePrepQuestionFromTimetable}
            onStartStudyFromTimetable={handleStartFromTimetable}
          />
        )}

        {activeTab === 'questions' && (
          <QuestionsView
            questions={questions}
            onAddQuestion={addQuestion}
            onUpdateQuestion={updateQuestion}
            onDeleteQuestion={deleteQuestion}
          />
        )}

        {activeTab === 'progress' && (
          <BibleProgressView
            progress={progress}
            onToggleChapter={toggleChapter}
            onSetBookChapters={setBookChapters}
            onExportJson={exportAllJson}
            onResetDemoData={resetDemoData}
          />
        )}
      </AppShell>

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
}
