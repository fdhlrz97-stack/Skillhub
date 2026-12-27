import { useEffect, useMemo, useState } from 'react';
import rawCurriculum from './data/curriculum.json';
import { buildTextbookCurriculum } from './data/textbookOrder';
import type {
  ActiveLanguage,
  AppView,
  CurriculumData,
  Lesson,
  MockExamHistoryRecord,
  QuizQuestion,
  UserProgress,
  WeakQuestionRecord,
} from './types/curriculum';
import {
  applyActivityReward,
  createDefaultProgress,
  findNextRecommendedLesson,
  flattenLessons,
  getEffectiveStreakDays,
  getLessonProgress,
  loadProgress,
  saveProgress,
} from './utils/storage';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { LanguageSlotView } from './components/LanguageSlotView';
import { RoadmapView } from './components/RoadmapView';
import { LessonPlayer } from './components/LessonPlayer';
import { VocabBankView } from './components/VocabBankView';
import { WeakItemsView } from './components/WeakItemsView';
import { ProgressView } from './components/ProgressView';
import { MockExamView } from './components/MockExamView';
import { QuickReferenceView } from './components/QuickReferenceView';

const curriculum = buildTextbookCurriculum(rawCurriculum as CurriculumData);

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [view, setView] = useState<AppView>('roadmap');
  const [activeLanguage, setActiveLanguage] = useState<ActiveLanguage>('ja');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeLessonId, setActiveLessonId] = useState<string>(progress.activeLessonId || 't1-1');

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const flat = useMemo(() => flattenLessons(curriculum), []);
  const nextRecommended = useMemo(
    () => findNextRecommendedLesson(curriculum, progress),
    [progress]
  );

  const activeEntry = useMemo(
    () => flat.find((f) => f.lesson.id === activeLessonId) ?? flat[0],
    [flat, activeLessonId]
  );

  const nextReadyAfterActive = useMemo(() => {
    const idx = flat.findIndex((f) => f.lesson.id === activeEntry.lesson.id);
    for (let i = idx + 1; i < flat.length; i++) {
      if (flat[i].lesson.isReady) return flat[i].lesson;
    }
    return null;
  }, [flat, activeEntry]);

  const summaryStats = useMemo(() => {
    const readyLessons = flat.filter((f) => f.lesson.isReady);
    const passedCount = readyLessons.filter((f) => getLessonProgress(progress, f.lesson.id).passed).length;
    const totalVocab = readyLessons.reduce((acc, f) => acc + f.lesson.mandatory_vocab.length, 0);
    const memorizedCount = readyLessons.reduce((acc, f) => {
      const lp = getLessonProgress(progress, f.lesson.id);
      const validIds = new Set(f.lesson.mandatory_vocab.map((v) => v.id));
      return acc + lp.memorizedVocabIds.filter((id) => validIds.has(id)).length;
    }, 0);
    return {
      passedCount,
      totalReadyCount: readyLessons.length,
      totalVocab,
      memorizedCount,
      weakCount: Object.keys(progress.weakQuestions).length,
      streakDays: getEffectiveStreakDays(progress),
    };
  }, [flat, progress]);

  const openLesson = (lesson: Lesson) => {
    if (!lesson.isReady) return;
    setActiveLanguage('ja');
    setActiveLessonId(lesson.id);
    setProgress((prev) => ({
      ...prev,
      activeLessonId: lesson.id,
    }));
    setView('lesson');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (nextView: AppView) => {
    setActiveLanguage('ja');
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteCore = (lessonId: string) => {
    setProgress((prev) => {
      const current = getLessonProgress(prev, lessonId);
      const wasDone = current.coreCompleted;
      const rewardPatch = !wasDone ? applyActivityReward(prev, 20) : {};
      return {
        ...prev,
        ...rewardPatch,
        lessons: {
          ...prev.lessons,
          [lessonId]: { ...current, coreCompleted: true },
        },
      };
    });
  };

  const handleDrillPassed = (lessonId: string) => {
    setProgress((prev) => {
      const current = getLessonProgress(prev, lessonId);
      const wasDone = current.drillPassed;
      const rewardPatch = !wasDone ? applyActivityReward(prev, 30) : {};
      return {
        ...prev,
        ...rewardPatch,
        lessons: {
          ...prev.lessons,
          [lessonId]: { ...current, drillPassed: true },
        },
      };
    });
  };

  const handleCompleteDialogues = (lessonId: string) => {
    setProgress((prev) => {
      const current = getLessonProgress(prev, lessonId);
      const wasDone = Boolean(current.dialoguesCompleted);
      const rewardPatch = !wasDone ? applyActivityReward(prev, 20) : {};
      return {
        ...prev,
        ...rewardPatch,
        lessons: {
          ...prev.lessons,
          [lessonId]: { ...current, dialoguesCompleted: true },
        },
      };
    });
  };

  const handleCompleteRenshuu = (lessonId: string) => {
    setProgress((prev) => {
      const current = getLessonProgress(prev, lessonId);
      const wasDone = Boolean(current.renshuuPassed);
      const rewardPatch = !wasDone ? applyActivityReward(prev, 35) : {};
      return {
        ...prev,
        ...rewardPatch,
        lessons: {
          ...prev.lessons,
          [lessonId]: { ...current, renshuuPassed: true },
        },
      };
    });
  };

  const handleToggleMemorized = (lessonId: string, vocabId: string) => {
    setProgress((prev) => {
      const current = getLessonProgress(prev, lessonId);
      const exists = current.memorizedVocabIds.includes(vocabId);
      const rewardPatch = !exists ? applyActivityReward(prev, 5) : {};
      return {
        ...prev,
        ...rewardPatch,
        lessons: {
          ...prev.lessons,
          [lessonId]: {
            ...current,
            memorizedVocabIds: exists
              ? current.memorizedVocabIds.filter((id) => id !== vocabId)
              : [...current.memorizedVocabIds, vocabId],
          },
        },
      };
    });
  };

  const handleRecordWrongQuestion = (lesson: Lesson, question: QuizQuestion) => {
    setProgress((prev) => {
      const existing = prev.weakQuestions[question.id];
      return {
        ...prev,
        weakQuestions: {
          ...prev.weakQuestions,
          [question.id]: {
            questionId: question.id,
            lessonId: lesson.id,
            lessonCode: lesson.code,
            lessonTitle: lesson.title,
            missCount: existing ? existing.missCount + 1 : 1,
            lastMissedAt: new Date().toISOString(),
            prompt: question.prompt,
            japaneseStimulus: question.japaneseStimulus,
            audioText: question.audioText,
            topic: question.topic,
            options: question.options,
            correctIndex: question.correctIndex,
            explanation: question.explanation,
          },
        },
      };
    });
  };

  const handleFinishQuiz = (lessonId: string, scorePercent: number, passed: boolean) => {
    setProgress((prev) => {
      const current = getLessonProgress(prev, lessonId);
      const xpGain = passed && !current.passed ? 100 : 25;
      const rewardPatch = applyActivityReward(prev, xpGain);
      return {
        ...prev,
        ...rewardPatch,
        lessons: {
          ...prev.lessons,
          [lessonId]: {
            ...current,
            quizAttempts: current.quizAttempts + 1,
            bestQuizScore:
              current.bestQuizScore === null ? scorePercent : Math.max(current.bestQuizScore, scorePercent),
            passed: current.passed || passed,
            passedAt: passed && !current.passedAt ? new Date().toISOString() : current.passedAt,
          },
        },
      };
    });
  };

  const handleCompleteQuickPractice = () => {
    setProgress((prev) => ({
      ...prev,
      ...applyActivityReward(prev, 25),
    }));
  };

  const handleResolveWeakQuestion = (questionId: string) => {
    setProgress((prev) => {
      const copy = { ...prev.weakQuestions };
      delete copy[questionId];
      return { ...prev, weakQuestions: copy };
    });
  };

  const handleClearWeakQuestions = () => {
    setProgress((prev) => ({ ...prev, weakQuestions: {} }));
  };

  const handleTogglePreviewUnlock = () => {
    setProgress((prev) => ({ ...prev, previewUnlockAll: !prev.previewUnlockAll }));
  };

  const handleCompleteMockExam = (
    record: MockExamHistoryRecord,
    wrongItems: WeakQuestionRecord[]
  ) => {
    setProgress((prev) => {
      const nextWeak = { ...prev.weakQuestions };
      for (const item of wrongItems) {
        const existing = nextWeak[item.questionId];
        nextWeak[item.questionId] = {
          ...item,
          missCount: existing ? existing.missCount + 1 : 1,
        };
      }
      return {
        ...prev,
        ...applyActivityReward(prev, 150),
        weakQuestions: nextWeak,
        mockExamHistory: [...(prev.mockExamHistory ?? []), record],
      };
    });
  };

  const handleClearMockHistory = () => {
    setProgress((prev) => ({ ...prev, mockExamHistory: [] }));
  };

  const handleResetProgress = () => {
    const fresh = createDefaultProgress('t1-1');
    setProgress(fresh);
    setActiveLessonId('t1-1');
  };

  return (
    <div className="min-h-screen bg-[#F4F6FA] text-[#0F172A] flex">
      {/* Left Navigation Sidebar */}
      <Sidebar
        currentView={view}
        activeLanguage={activeLanguage}
        weakCount={summaryStats.weakCount}
        nextLesson={nextRecommended}
        passedCount={summaryStats.passedCount}
        totalReadyCount={summaryStats.totalReadyCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onNavigate={handleNavigate}
        onSelectJapanese={() => setActiveLanguage('ja')}
        onSelectSubject={(subject) => {
          setActiveLanguage(subject);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onContinueLesson={() => openLesson(nextRecommended)}
      />

      {/* Main Content Area offset for Desktop Sidebar */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <TopBar
          activeLanguage={activeLanguage}
          streakDays={summaryStats.streakDays}
          xp={progress.xp || 0}
          memorizedCount={summaryStats.memorizedCount}
          totalVocabCount={summaryStats.totalVocab}
          onSelectLanguage={(lang) => {
            setActiveLanguage(lang);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1">
          {activeLanguage !== 'ja' ? (
            <LanguageSlotView
              mode={activeLanguage}
              onBackToJapanese={() => setActiveLanguage('ja')}
              onSelectSubject={(subject) => {
                setActiveLanguage(subject);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          ) : (
            <>
              {view === 'roadmap' && (
                <RoadmapView
                  curriculum={curriculum}
                  progress={progress}
                  nextLesson={nextRecommended}
                  onSelectLesson={openLesson}
                  onTogglePreviewUnlock={handleTogglePreviewUnlock}
                  onOpenVocabBank={() => handleNavigate('vocab')}
                  onOpenMockExam={() => handleNavigate('mock')}
                />
              )}

              {view === 'lesson' && activeEntry && (
                <LessonPlayer
                  key={activeEntry.lesson.id}
                  stage={activeEntry.stage}
                  lesson={activeEntry.lesson}
                  lessonProgress={getLessonProgress(progress, activeEntry.lesson.id)}
                  passingScorePercent={curriculum.passingScorePercent}
                  nextLesson={nextReadyAfterActive}
                  onBack={() => handleNavigate('roadmap')}
                  onCompleteCore={() => handleCompleteCore(activeEntry.lesson.id)}
                  onToggleMemorized={(vocabId) =>
                    handleToggleMemorized(activeEntry.lesson.id, vocabId)
                  }
                  onDrillPassed={() => handleDrillPassed(activeEntry.lesson.id)}
                  onCompleteDialogues={() => handleCompleteDialogues(activeEntry.lesson.id)}
                  onCompleteRenshuu={() => handleCompleteRenshuu(activeEntry.lesson.id)}
                  onRecordWrong={(q) => handleRecordWrongQuestion(activeEntry.lesson, q)}
                  onFinishQuiz={(score, passed) =>
                    handleFinishQuiz(activeEntry.lesson.id, score, passed)
                  }
                  onOpenNextLesson={openLesson}
                />
              )}

              {view === 'vocab' && (
                <VocabBankView
                  curriculum={curriculum}
                  progress={progress}
                  onToggleMemorized={handleToggleMemorized}
                  onCompleteQuickPractice={handleCompleteQuickPractice}
                  onBackToRoadmap={() => handleNavigate('roadmap')}
                />
              )}

              {view === 'reference' && (
                <QuickReferenceView curriculum={curriculum} />
              )}

              {view === 'weak' && (
                <WeakItemsView
                  weakQuestions={progress.weakQuestions}
                  onResolveQuestion={handleResolveWeakQuestion}
                  onClearAll={handleClearWeakQuestions}
                  onGoToRoadmap={() => handleNavigate('roadmap')}
                />
              )}

              {view === 'mock' && (
                <MockExamView
                  history={progress.mockExamHistory ?? []}
                  onCompleteExam={handleCompleteMockExam}
                  onClearHistory={handleClearMockHistory}
                  onOpenWeakItems={() => handleNavigate('weak')}
                />
              )}

              {view === 'progress' && (
                <ProgressView
                  curriculum={curriculum}
                  progress={progress}
                  onImportProgress={(imported) => {
                    setProgress(imported);
                    setActiveLessonId(imported.activeLessonId || 't1-1');
                  }}
                  onResetProgress={handleResetProgress}
                />
              )}
            </>
          )}
        </main>

        <footer className="border-t border-[#E2E8F0] bg-white mt-12">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#64748B]">
            <span>MySkillHub — Panduan Belajar Bahasa Jepang Terstruktur</span>
            <span>Progres belajar tersimpan otomatis di perangkat ini</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
