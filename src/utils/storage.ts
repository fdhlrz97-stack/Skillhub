import type {
  CurriculumData,
  Lesson,
  LessonProgress,
  MockExamHistoryRecord,
  Stage,
  UserProgress,
  WeakQuestionRecord,
} from '../types/curriculum';

export const STORAGE_KEY = 'jalurn5_progress_v1';
export const CURRENT_SCHEMA_VERSION = 1;

export function createEmptyLessonProgress(): LessonProgress {
  return {
    coreCompleted: false,
    memorizedVocabIds: [],
    drillPassed: false,
    dialoguesCompleted: false,
    renshuuPassed: false,
    bestQuizScore: null,
    quizAttempts: 0,
    passed: false,
    passedAt: null,
  };
}

export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateString(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function computeDerivedXp(
  lessons: Record<string, LessonProgress>,
  mockExamHistory: MockExamHistoryRecord[]
): number {
  let total = 0;
  for (const lp of Object.values(lessons)) {
    if (lp.coreCompleted) total += 20;
    if (lp.drillPassed) total += 30;
    if (lp.dialoguesCompleted) total += 20;
    if (lp.renshuuPassed) total += 35;
    if (lp.passed) total += 100;
    total += lp.memorizedVocabIds.length * 5;
  }
  total += mockExamHistory.length * 150;
  return total;
}

export function applyActivityReward(prev: UserProgress, xpDelta: number): Pick<UserProgress, 'xp' | 'streakDays' | 'lastActiveDate'> {
  const today = getTodayDateString();
  const yesterday = getYesterdayDateString();
  let nextStreak = prev.streakDays || 0;
  let nextDate = prev.lastActiveDate;

  if (prev.lastActiveDate === today) {
    nextStreak = Math.max(1, prev.streakDays || 1);
  } else if (prev.lastActiveDate === yesterday) {
    nextStreak = (prev.streakDays || 0) + 1;
    nextDate = today;
  } else {
    nextStreak = 1;
    nextDate = today;
  }

  return {
    xp: Math.max(0, (prev.xp || 0) + xpDelta),
    streakDays: nextStreak,
    lastActiveDate: nextDate,
  };
}

export function getEffectiveStreakDays(progress: UserProgress): number {
  if (!progress.lastActiveDate) return 0;
  const today = getTodayDateString();
  const yesterday = getYesterdayDateString();
  if (progress.lastActiveDate === today || progress.lastActiveDate === yesterday) {
    return progress.streakDays || 0;
  }
  return 0;
}

export function createDefaultProgress(defaultLessonId = 't1-1'): UserProgress {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    lastUpdated: new Date().toISOString(),
    activeLessonId: defaultLessonId,
    previewUnlockAll: false,
    lessons: {},
    weakQuestions: {},
    mockExamHistory: [],
    xp: 0,
    streakDays: 0,
    lastActiveDate: null,
  };
}

export function getLessonProgress(progress: UserProgress, lessonId: string): LessonProgress {
  return progress.lessons[lessonId] ?? createEmptyLessonProgress();
}

export function flattenLessons(curriculum: CurriculumData): Array<{ lesson: Lesson; stage: Stage; globalIndex: number }> {
  const result: Array<{ lesson: Lesson; stage: Stage; globalIndex: number }> = [];
  let idx = 0;
  for (const stage of curriculum.stages) {
    for (const lesson of stage.lessons) {
      result.push({ lesson, stage, globalIndex: idx++ });
    }
  }
  return result;
}

/**
 * Determine whether a lesson is unlocked via strict sequential gating:
 * - Bab 1.1 is always unlocked.
 * - Any subsequent lesson unlocks when the previous lesson in the roadmap is passed,
 *   OR when a syllabus-only gap precedes a ready chapter and the previous ready chapter is passed.
 * - Users can also toggle "Pratinjau Bebas" explicitly to test ready chapters directly.
 */
export function isLessonUnlocked(
  lessonId: string,
  curriculum: CurriculumData,
  progress: UserProgress
): boolean {
  if (progress.previewUnlockAll) return true;

  const flat = flattenLessons(curriculum);
  const idx = flat.findIndex((item) => item.lesson.id === lessonId);
  if (idx <= 0) return true;

  // Strict immediate predecessor passed
  const prev = flat[idx - 1];
  if (getLessonProgress(progress, prev.lesson.id).passed) return true;

  // If the immediate predecessor is a syllabus-only placeholder (not ready yet),
  // check the nearest previous ready lesson so learners who finish 1.2 aren't blocked forever from 1.11.
  if (!prev.lesson.isReady) {
    for (let i = idx - 1; i >= 0; i--) {
      if (flat[i].lesson.isReady) {
        return getLessonProgress(progress, flat[i].lesson.id).passed;
      }
    }
  }

  return false;
}

export function findNextRecommendedLesson(curriculum: CurriculumData, progress: UserProgress): Lesson {
  const flat = flattenLessons(curriculum);
  // First ready lesson that is unlocked and not passed yet
  const candidate = flat.find(
    ({ lesson }) => lesson.isReady && isLessonUnlocked(lesson.id, curriculum, progress) && !getLessonProgress(progress, lesson.id).passed
  );
  if (candidate) return candidate.lesson;

  const lastActive = flat.find(({ lesson }) => lesson.id === progress.activeLessonId && lesson.isReady);
  if (lastActive) return lastActive.lesson;

  return flat[0].lesson;
}

export function loadProgress(): UserProgress {
  if (typeof window === 'undefined') return createDefaultProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as unknown;
    return validateAndNormalizeProgress(parsed);
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: UserProgress = {
      ...progress,
      lastUpdated: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function validateAndNormalizeProgress(data: unknown): UserProgress {
  if (!data || typeof data !== 'object') {
    throw new Error('Format berkas JSON tidak valid (harus berupa objek progres).');
  }
  const obj = data as Record<string, unknown>;
  if (typeof obj.lessons !== 'object' || obj.lessons === null) {
    throw new Error('Struktur JSON tidak sesuai: properti "lessons" tidak ditemukan.');
  }

  const normalizedLessons: Record<string, LessonProgress> = {};
  for (const [key, val] of Object.entries(obj.lessons as Record<string, unknown>)) {
    if (val && typeof val === 'object') {
      const lp = val as Record<string, unknown>;
      const isPassed = Boolean(lp.passed);
      normalizedLessons[key] = {
        coreCompleted: Boolean(lp.coreCompleted),
        memorizedVocabIds: Array.isArray(lp.memorizedVocabIds)
          ? lp.memorizedVocabIds.filter((x): x is string => typeof x === 'string')
          : [],
        drillPassed: Boolean(lp.drillPassed),
        dialoguesCompleted: isPassed ? true : Boolean(lp.dialoguesCompleted),
        renshuuPassed: isPassed ? true : Boolean(lp.renshuuPassed),
        bestQuizScore: typeof lp.bestQuizScore === 'number' ? lp.bestQuizScore : null,
        quizAttempts: typeof lp.quizAttempts === 'number' ? lp.quizAttempts : 0,
        passed: isPassed,
        passedAt: typeof lp.passedAt === 'string' ? lp.passedAt : null,
      };
    }
  }

  const normalizedWeak: Record<string, WeakQuestionRecord> = {};
  if (obj.weakQuestions && typeof obj.weakQuestions === 'object') {
    for (const [key, val] of Object.entries(obj.weakQuestions as Record<string, unknown>)) {
      if (val && typeof val === 'object') {
        const wq = val as Record<string, unknown>;
        if (
          typeof wq.questionId === 'string' &&
          typeof wq.prompt === 'string' &&
          Array.isArray(wq.options) &&
          typeof wq.correctIndex === 'number'
        ) {
          normalizedWeak[key] = {
            questionId: wq.questionId,
            lessonId: typeof wq.lessonId === 'string' ? wq.lessonId : '',
            lessonCode: typeof wq.lessonCode === 'string' ? wq.lessonCode : '',
            lessonTitle: typeof wq.lessonTitle === 'string' ? wq.lessonTitle : '',
            missCount: typeof wq.missCount === 'number' ? Math.max(1, wq.missCount) : 1,
            lastMissedAt: typeof wq.lastMissedAt === 'string' ? wq.lastMissedAt : new Date().toISOString(),
            prompt: wq.prompt,
            japaneseStimulus: typeof wq.japaneseStimulus === 'string' ? wq.japaneseStimulus : undefined,
            audioText: typeof wq.audioText === 'string' ? wq.audioText : undefined,
            topic: typeof wq.topic === 'string' ? wq.topic : 'Ulasan',
            options: wq.options.filter((x): x is string => typeof x === 'string'),
            correctIndex: wq.correctIndex,
            explanation: typeof wq.explanation === 'string' ? wq.explanation : '',
          };
        }
      }
    }
  }

  const normalizedHistory: MockExamHistoryRecord[] = [];
  if (Array.isArray(obj.mockExamHistory)) {
    for (const item of obj.mockExamHistory) {
      if (item && typeof item === 'object') {
        const h = item as Record<string, unknown>;
        const scores = h.scores as Record<string, unknown> | undefined;
        const counts = h.correctCounts as Record<string, unknown> | undefined;
        if (
          typeof h.id === 'string' &&
          typeof h.takenAt === 'string' &&
          scores &&
          typeof scores.mojiGoi === 'number' &&
          typeof scores.bunpouDokkai === 'number' &&
          typeof scores.choukai === 'number' &&
          typeof scores.total === 'number'
        ) {
          normalizedHistory.push({
            id: h.id,
            takenAt: h.takenAt,
            scores: {
              mojiGoi: scores.mojiGoi,
              bunpouDokkai: scores.bunpouDokkai,
              choukai: scores.choukai,
              total: scores.total,
            },
            correctCounts: {
              mojiGoi: typeof counts?.mojiGoi === 'number' ? counts.mojiGoi : 0,
              bunpouDokkai: typeof counts?.bunpouDokkai === 'number' ? counts.bunpouDokkai : 0,
              choukai: typeof counts?.choukai === 'number' ? counts.choukai : 0,
            },
            passed: Boolean(h.passed),
            wrongCount: typeof h.wrongCount === 'number' ? h.wrongCount : 0,
            elapsedSeconds: typeof h.elapsedSeconds === 'number' ? h.elapsedSeconds : 0,
          });
        }
      }
    }
  }

  const derivedXp = computeDerivedXp(normalizedLessons, normalizedHistory);
  const storedXp = typeof obj.xp === 'number' && Number.isFinite(obj.xp) ? Math.max(0, Math.round(obj.xp)) : null;
  const storedStreak =
    typeof obj.streakDays === 'number' && Number.isFinite(obj.streakDays)
      ? Math.max(0, Math.round(obj.streakDays))
      : 0;
  const lastActiveDate = typeof obj.lastActiveDate === 'string' ? obj.lastActiveDate : null;

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    lastUpdated: typeof obj.lastUpdated === 'string' ? obj.lastUpdated : new Date().toISOString(),
    activeLessonId: typeof obj.activeLessonId === 'string' ? obj.activeLessonId : 't1-1',
    previewUnlockAll: Boolean(obj.previewUnlockAll),
    lessons: normalizedLessons,
    weakQuestions: normalizedWeak,
    mockExamHistory: normalizedHistory,
    xp: storedXp !== null ? Math.max(storedXp, derivedXp) : derivedXp,
    streakDays: storedStreak,
    lastActiveDate,
  };
}

export function exportProgressToJson(progress: UserProgress): void {
  const payload = JSON.stringify(progress, null, 2);
  const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const datePart = new Date().toISOString().slice(0, 10);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `jalurn5-progres-${datePart}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
