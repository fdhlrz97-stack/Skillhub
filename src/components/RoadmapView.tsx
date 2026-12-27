import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Layers,
  Lock,
  Play,
  Star,
  Trophy,
  Unlock,
} from 'lucide-react';
import type { CurriculumData, Lesson, UserProgress } from '../types/curriculum';
import { isFiveStepLesson } from '../data/textbookOrder';
import { flattenLessons, getLessonProgress, isLessonUnlocked } from '../utils/storage';

interface RoadmapViewProps {
  curriculum: CurriculumData;
  progress: UserProgress;
  nextLesson: Lesson;
  onSelectLesson: (lesson: Lesson) => void;
  onTogglePreviewUnlock: () => void;
  onOpenVocabBank: () => void;
  onOpenMockExam: () => void;
}

type StageFilter = 'all' | 'ready';

// Gentle Duolingo-style horizontal wave offsets for desktop/tablet
const WAVE_OFFSETS = [0, 56, 82, 56, 0, -56, -82, -56];

const UNIT_THEMES: Array<{ bg: string; border: string; accent: string }> = [
  { bg: 'bg-[#2563EB]', border: 'border-[#1E40AF]', accent: 'text-[#DBEAFE]' },
  { bg: 'bg-[#059669]', border: 'border-[#047857]', accent: 'text-[#D1FAE5]' },
  { bg: 'bg-[#0284C7]', border: 'border-[#0369A1]', accent: 'text-[#E0F2FE]' },
  { bg: 'bg-[#4F46E5]', border: 'border-[#3730A3]', accent: 'text-[#E0E7FF]' },
  { bg: 'bg-[#0D9488]', border: 'border-[#0F766E]', accent: 'text-[#CCFBF1]' },
  { bg: 'bg-[#D97706]', border: 'border-[#B45309]', accent: 'text-[#FEF3C7]' },
];

export function RoadmapView({
  curriculum,
  progress,
  nextLesson,
  onSelectLesson,
  onTogglePreviewUnlock,
  onOpenVocabBank,
  onOpenMockExam,
}: RoadmapViewProps) {
  const [filter, setFilter] = useState<StageFilter>('all');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(nextLesson.id);

  const stats = useMemo(() => {
    const flat = flattenLessons(curriculum);
    const readyLessons = flat.filter((f) => f.lesson.isReady);
    const passedReadyCount = readyLessons.filter((f) => getLessonProgress(progress, f.lesson.id).passed).length;
    const totalVocabAvailable = readyLessons.reduce((acc, f) => acc + f.lesson.mandatory_vocab.length, 0);
    return {
      totalSyllabus: flat.length,
      readyCount: readyLessons.length,
      passedReadyCount,
      totalVocabAvailable,
    };
  }, [curriculum, progress]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
      {/* 2 Main Tracks Header Switcher */}
      <section className="space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#2563EB]">Bahasa Jepang · Dasbor Utama</p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
            Pilih Jalur Belajarmu
          </h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Jalur 1: Active */}
          <div className="bg-white border-2 border-[#2563EB] rounded-2xl p-4 sm:p-5 flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#2563EB]">
                Jalur 1 · Aktif
              </p>
              <h2 className="font-display text-base font-bold text-[#0F172A]">
                Peta Kurikulum Terstruktur
              </h2>
              <p className="text-xs text-[#475569] leading-relaxed tabular-nums">
                Mulai dari Dasar → JLPT N5 · {stats.passedReadyCount}/{stats.readyCount} pelajaran selesai
              </p>
            </div>
            <Star className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
          </div>

          {/* Jalur 2: Free Vocab Hub */}
          <button
            type="button"
            onClick={onOpenVocabBank}
            className="text-left bg-white border border-[#E2E8F0] hover:border-[#10B981] hover:bg-[#F0FDF4]/50 rounded-2xl p-4 sm:p-5 flex items-start justify-between gap-3 transition-all cursor-pointer group"
          >
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#059669]">
                Jalur 2 · Bebas Akses
              </p>
              <h2 className="font-display text-base font-bold text-[#0F172A] group-hover:text-[#047857]">
                Pusat Kosakata & Latihan Bebas
              </h2>
              <p className="text-xs text-[#475569] leading-relaxed tabular-nums">
                Non-JLPT · {stats.totalVocabAvailable} kata tematik, Flashcard & Latihan Cepat
              </p>
            </div>
            <Layers className="w-5 h-5 text-[#059669] shrink-0 mt-0.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Filter & Preview Unlock Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-xl self-start">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] ${
              filter === 'all' ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Semua Tahap ({curriculum.stages.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('ready')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] ${
              filter === 'ready' ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Pelajaran Tersedia ({stats.readyCount})
          </button>
        </div>

        <button
          type="button"
          onClick={onTogglePreviewUnlock}
          className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
            progress.previewUnlockAll
              ? 'bg-[#EFF6FF] text-[#1E40AF] border-[#93C5FD]'
              : 'bg-white text-[#475569] border-[#E2E8F0] hover:text-[#0F172A]'
          }`}
        >
          {progress.previewUnlockAll ? (
            <Unlock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>
            {progress.previewUnlockAll ? 'Akses Bebas Aktif' : 'Belajar Bertahap'}
          </span>
        </button>
      </div>

      {/* Duolingo-Style Vertical Winding Curriculum Path */}
      <div className="space-y-12 pb-6">
        {curriculum.stages.map((stage, stageIndex) => {
          const visibleLessons =
            filter === 'ready' ? stage.lessons.filter((l) => l.isReady) : stage.lessons;
          if (visibleLessons.length === 0) return null;

          const readyInStage = stage.lessons.filter((l) => l.isReady).length;
          const passedInStage = stage.lessons.filter(
            (l) => getLessonProgress(progress, l.id).passed
          ).length;
          const unitPct = readyInStage > 0 ? Math.round((passedInStage / readyInStage) * 100) : 0;
          const theme = UNIT_THEMES[stageIndex % UNIT_THEMES.length];

          return (
            <section key={stage.id} className="space-y-6">
              {/* Unit Header Banner */}
              <div
                className={`${theme.bg} border-b-4 ${theme.border} text-white rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
              >
                <div className="space-y-1 max-w-2xl">
                  <p className={`text-xs font-semibold tabular-nums ${theme.accent}`}>
                    Tahap {stage.stageNumber} · {stage.targetSummary}
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight">
                    {stage.title}
                  </h2>
                  <p className={`text-xs sm:text-sm leading-relaxed ${theme.accent}`}>
                    {stage.description}
                  </p>
                </div>

                <div className="shrink-0 sm:text-right space-y-1.5 min-w-[120px]">
                  <p className="text-xs font-bold tabular-nums">
                    {passedInStage} / {readyInStage} selesai
                  </p>
                  <div className="h-2 bg-black/20 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-white rounded-full transition-all duration-300"
                      style={{ width: `${unitPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Winding Vertical Nodes */}
              <div className="relative flex flex-col items-center py-2">
                {visibleLessons.map((lesson, idx) => {
                  const lp = getLessonProgress(progress, lesson.id);
                  const unlocked = isLessonUnlocked(lesson.id, curriculum, progress);
                  const isInteractive = lesson.isReady && unlocked;
                  const isCurrentActive = lesson.id === nextLesson.id && !lp.passed;
                  const isSelected = selectedLessonId === lesson.id;
                  const waveX = WAVE_OFFSETS[idx % WAVE_OFFSETS.length];
                  const nextWaveX =
                    idx < visibleLessons.length - 1
                      ? WAVE_OFFSETS[(idx + 1) % WAVE_OFFSETS.length]
                      : null;

                  const fiveStep = isFiveStepLesson(lesson);
                  const dialoguesDone = Boolean(lp.dialoguesCompleted || lp.passed);
                  const renshuuDone = Boolean(lp.renshuuPassed || lp.passed);
                  const totalSteps = fiveStep ? 5 : 3;
                  const stepDoneCount = fiveStep
                    ? (lp.drillPassed ? 1 : 0) +
                      (lp.coreCompleted ? 1 : 0) +
                      (dialoguesDone ? 1 : 0) +
                      (renshuuDone ? 1 : 0) +
                      (lp.passed ? 1 : 0)
                    : (lp.coreCompleted ? 1 : 0) +
                      (lp.drillPassed ? 1 : 0) +
                      (lp.passed ? 1 : 0);

                  let circleClass =
                    'bg-[#E2E8F0] border-[#CBD5E1] text-[#94A3B8] hover:bg-[#DDE3EC]';
                  if (lp.passed) {
                    circleClass =
                      'bg-[#10B981] border-[#047857] text-white hover:bg-[#059669]';
                  } else if (isCurrentActive) {
                    circleClass =
                      'bg-[#2563EB] border-[#1E40AF] text-white ring-[6px] ring-[#2563EB]/20 hover:bg-[#1D4ED8]';
                  } else if (isInteractive) {
                    circleClass =
                      'bg-white border-[#93C5FD] text-[#2563EB] hover:bg-[#EFF6FF]';
                  }

                  return (
                    <div key={lesson.id} className="w-full flex flex-col items-center">
                      {/* Node Row */}
                      <div
                        className="relative flex flex-col items-center transition-transform"
                        style={{ transform: `translateX(clamp(-72px, ${waveX}px, 72px))` }}
                      >
                        {isCurrentActive && (
                          <span className="mb-2 px-3 py-1 bg-[#0F172A] text-white text-[11px] font-bold rounded-lg whitespace-nowrap">
                            Mulai di sini
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            setSelectedLessonId((prev) => (prev === lesson.id ? '' : lesson.id))
                          }
                          aria-label={`Pelajaran ${lesson.code}: ${lesson.title} (${
                            lp.passed ? 'Selesai' : isInteractive ? 'Siap dipelajari' : 'Belum terbuka'
                          })`}
                          aria-expanded={isSelected}
                          className={`relative w-[74px] h-[74px] rounded-full border-b-[6px] border-x border-t flex items-center justify-center transition-all active:translate-y-[2px] active:border-b-[3px] cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2563EB]/40 ${circleClass} ${
                            isSelected ? 'scale-105' : ''
                          }`}
                        >
                          {lp.passed ? (
                            <Check className="w-8 h-8 stroke-[3]" aria-hidden="true" />
                          ) : isCurrentActive ? (
                            <Play className="w-7 h-7 fill-current ml-0.5" aria-hidden="true" />
                          ) : isInteractive ? (
                            <BookOpen className="w-7 h-7" aria-hidden="true" />
                          ) : (
                            <Lock className="w-6 h-6" aria-hidden="true" />
                          )}
                        </button>

                        {/* Compact Node Label */}
                        <div className="mt-2 text-center max-w-[190px]">
                          <p
                            className={`text-xs font-bold tabular-nums leading-tight ${
                              lp.passed
                                ? 'text-[#047857]'
                                : isInteractive
                                ? 'text-[#0F172A]'
                                : 'text-[#64748B]'
                            }`}
                          >
                            Pelajaran {lesson.code}
                            {lp.passed && lp.bestQuizScore !== null ? ` · ${lp.bestQuizScore}%` : ''}
                          </p>
                          <p className="text-[11px] text-[#475569] leading-snug line-clamp-1 mt-0.5">
                            {lesson.title}
                          </p>
                        </div>
                      </div>

                      {/* Expandable Lesson Detail Card directly beneath selected node */}
                      {isSelected && (
                        <div className="w-full max-w-md mt-4 mb-2 bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-4">
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                              <span className="font-semibold text-[#2563EB]">
                                Tahap {stage.stageNumber} · Pelajaran {lesson.code} · {lesson.estimatedMinutes} mnt
                              </span>
                              <span
                                className={`font-semibold ${
                                  lp.passed
                                    ? 'text-[#059669]'
                                    : isInteractive
                                    ? 'text-[#1E40AF]'
                                    : 'text-[#64748B]'
                                }`}
                              >
                                {lp.passed
                                  ? 'Selesai'
                                  : isInteractive
                                  ? `${stepDoneCount}/${totalSteps} langkah`
                                  : 'Terkunci'}
                              </span>
                            </div>
                            <h3 className="font-display text-lg font-bold text-[#0F172A]">
                              {lesson.title}
                            </h3>
                            <p className="text-xs text-[#475569] leading-relaxed">
                              {lesson.subtitle}
                            </p>
                          </div>

                          {/* Mandatory Steps Indicator (5-step textbook cycle or 3-step script/Kanji/vocab) */}
                          {fiveStep ? (
                            <div className="grid grid-cols-5 gap-1.5 text-[10px] font-semibold">
                              <div
                                className={`p-1.5 rounded-lg text-center border truncate ${
                                  lp.drillPassed
                                    ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                                }`}
                              >
                                1. Kosakata
                              </div>
                              <div
                                className={`p-1.5 rounded-lg text-center border truncate ${
                                  lp.coreCompleted
                                    ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                                }`}
                              >
                                2. Materi
                              </div>
                              <div
                                className={`p-1.5 rounded-lg text-center border truncate ${
                                  dialoguesDone
                                    ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                                }`}
                              >
                                3. Dialog
                              </div>
                              <div
                                className={`p-1.5 rounded-lg text-center border truncate ${
                                  renshuuDone
                                    ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                                }`}
                              >
                                4. Latihan
                              </div>
                              <div
                                className={`p-1.5 rounded-lg text-center border truncate ${
                                  lp.passed
                                    ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                                }`}
                              >
                                5. Evaluasi
                              </div>
                            </div>
                          ) : (
                            <div className="grid grid-cols-3 gap-2 text-[11px] font-medium">
                              <div
                                className={`p-2 rounded-lg text-center border ${
                                  lp.coreCompleted
                                    ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                                }`}
                              >
                                1. Materi Inti
                              </div>
                              <div
                                className={`p-2 rounded-lg text-center border ${
                                  lp.drillPassed
                                    ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                                }`}
                              >
                                2. {lesson.mandatory_vocab.length} Kosakata
                              </div>
                              <div
                                className={`p-2 rounded-lg text-center border ${
                                  lp.passed
                                    ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                                }`}
                              >
                                3. Evaluasi ≥80%
                              </div>
                            </div>
                          )}

                          {isInteractive ? (
                            <button
                              type="button"
                              onClick={() => onSelectLesson(lesson)}
                              className={`w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold text-white rounded-xl border-b-[3px] active:translate-y-[1px] transition-all cursor-pointer min-h-[44px] ${
                                lp.passed
                                  ? 'bg-[#10B981] hover:bg-[#059669] border-[#047857]'
                                  : 'bg-[#2563EB] hover:bg-[#1D4ED8] border-[#1E40AF]'
                              }`}
                            >
                              <span>
                                {lp.passed
                                  ? 'Ulas Kembali'
                                  : stepDoneCount > 0
                                  ? 'Lanjutkan Pelajaran'
                                  : 'Mulai Belajar'}
                              </span>
                              <ArrowRight className="w-4 h-4" aria-hidden="true" />
                            </button>
                          ) : (
                            <div className="p-3 bg-[#F1F5F9] rounded-xl text-xs text-[#475569] text-center">
                              Selesaikan pelajaran sebelumnya dengan nilai minimal 80% untuk membuka pelajaran ini.
                            </div>
                          )}
                        </div>
                      )}

                      {/* Dashed Connector Line to Next Node */}
                      {nextWaveX !== null && (
                        <svg
                          viewBox="0 0 220 34"
                          className="w-[220px] h-[34px] overflow-visible pointer-events-none"
                          aria-hidden="true"
                        >
                          <path
                            d={`M ${110 + Math.max(-72, Math.min(72, waveX))} 0 C ${
                              110 + Math.max(-72, Math.min(72, waveX))
                            } 17, ${110 + Math.max(-72, Math.min(72, nextWaveX))} 17, ${
                              110 + Math.max(-72, Math.min(72, nextWaveX))
                            } 34`}
                            fill="none"
                            stroke={lp.passed ? '#10B981' : '#CBD5E1'}
                            strokeWidth="3.5"
                            strokeDasharray="6 6"
                            strokeLinecap="round"
                          />
                        </svg>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}

        {/* Finale Milestone Node: Simulasi Ujian N5 */}
        <section className="flex flex-col items-center pt-4 space-y-4">
          <svg viewBox="0 0 4 36" className="w-1 h-9 overflow-visible" aria-hidden="true">
            <line
              x1="2"
              y1="0"
              x2="2"
              y2="36"
              stroke="#CBD5E1"
              strokeWidth="3.5"
              strokeDasharray="6 6"
              strokeLinecap="round"
            />
          </svg>
          <button
            type="button"
            onClick={onOpenMockExam}
            className="w-24 h-24 rounded-full bg-[#F59E0B] hover:bg-[#D97706] border-b-[6px] border-x border-t border-[#B45309] text-white flex items-center justify-center ring-[8px] ring-[#F59E0B]/20 active:translate-y-[2px] active:border-b-[3px] transition-all cursor-pointer"
            aria-label="Buka Simulasi Ujian N5"
          >
            <Trophy className="w-10 h-10" aria-hidden="true" />
          </button>
          <div className="text-center space-y-1 max-w-md">
            <h2 className="font-display text-xl font-extrabold text-[#0F172A]">
              Simulasi Ujian JLPT N5
            </h2>
            <p className="text-xs text-[#475569] leading-relaxed">
              Uji kesiapan akhir dengan 3 sesi berwaktu (Moji & Goi, Bunpou & Dokkai, Choukai) skala skor resmi 0–180.
            </p>
            <button
              type="button"
              onClick={onOpenMockExam}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#B45309] bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#FCD34D] rounded-xl cursor-pointer min-h-[38px]"
            >
              <Award className="w-4 h-4" aria-hidden="true" />
              <span>Buka Simulasi Ujian N5</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
