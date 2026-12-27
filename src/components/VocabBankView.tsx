import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Layers,
  List,
  RotateCcw,
  Search,
  Shuffle,
  XCircle,
  Zap,
} from 'lucide-react';
import type { CurriculumData, UserProgress, VocabItem } from '../types/curriculum';
import { flattenLessons, getLessonProgress } from '../utils/storage';
import { AudioButton } from './AudioButton';

interface VocabBankViewProps {
  curriculum: CurriculumData;
  progress: UserProgress;
  onToggleMemorized: (lessonId: string, vocabId: string) => void;
  onCompleteQuickPractice: () => void;
  onBackToRoadmap: () => void;
}

type HubMode = 'themes' | 'flashcard' | 'practice' | 'list';
type VocabFilter = 'all' | 'memorized' | 'remaining';

interface VocabEntry {
  vocab: VocabItem;
  lessonId: string;
  lessonCode: string;
  lessonTitle: string;
  stageNumber: number;
  stageId: string;
  themeId: string;
  themeTitle: string;
  memorized: boolean;
}

interface ThemeCardGroup {
  id: string;
  title: string;
  subtitle: string;
  entries: VocabEntry[];
  memorizedCount: number;
  accentBg: string;
  accentText: string;
}

interface PracticeQuestion {
  entry: VocabEntry;
  options: string[];
  correctIndex: number;
}

const THEME_ACCENTS = [
  { bg: 'bg-[#EFF6FF]', text: 'text-[#1E40AF]' },
  { bg: 'bg-[#ECFDF5]', text: 'text-[#047857]' },
  { bg: 'bg-[#F0F9FF]', text: 'text-[#0369A1]' },
  { bg: 'bg-[#EEF2FF]', text: 'text-[#3730A3]' },
  { bg: 'bg-[#F0FDFA]', text: 'text-[#0F766E]' },
  { bg: 'bg-[#FFFBEB]', text: 'text-[#B45309]' },
];

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function VocabBankView({
  curriculum,
  progress,
  onToggleMemorized,
  onCompleteQuickPractice,
  onBackToRoadmap,
}: VocabBankViewProps) {
  const [mode, setMode] = useState<HubMode>('themes');
  const [activeThemeId, setActiveThemeId] = useState<string>('all');
  const [filter, setFilter] = useState<VocabFilter>('all');
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [hideReading, setHideReading] = useState(false);

  // Flashcard state
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [cardOrder, setCardOrder] = useState<string[] | null>(null);

  // Quick Practice state
  const [practiceQs, setPracticeQs] = useState<PracticeQuestion[]>([]);
  const [practiceIdx, setPracticeIdx] = useState(0);
  const [practiceChoice, setPracticeChoice] = useState<number | null>(null);
  const [practiceScore, setPracticeScore] = useState(0);
  const [practiceFinished, setPracticeFinished] = useState(false);

  const allEntries = useMemo<VocabEntry[]>(() => {
    const flat = flattenLessons(curriculum).filter((f) => f.lesson.isReady);
    return flat.flatMap(({ lesson, stage }) => {
      const lp = getLessonProgress(progress, lesson.id);
      const memSet = new Set(lp.memorizedVocabIds);
      const isStage6 = stage.stageNumber === 6;
      const themeId = isStage6 ? lesson.id : stage.id;
      const themeTitle = isStage6 ? lesson.title : stage.title;
      return lesson.mandatory_vocab.map((vocab) => ({
        vocab,
        lessonId: lesson.id,
        lessonCode: lesson.code,
        lessonTitle: lesson.title,
        stageNumber: stage.stageNumber,
        stageId: stage.id,
        themeId,
        themeTitle,
        memorized: memSet.has(vocab.id),
      }));
    });
  }, [curriculum, progress]);

  const themeGroups = useMemo<ThemeCardGroup[]>(() => {
    const map = new Map<string, ThemeCardGroup>();
    let accentIdx = 0;

    for (const entry of allEntries) {
      let group = map.get(entry.themeId);
      if (!group) {
        const accent = THEME_ACCENTS[accentIdx % THEME_ACCENTS.length];
        accentIdx++;
        const subtitle =
          entry.stageNumber === 6
            ? `Paket ${entry.lessonCode} · Bebas akses`
            : `Tahap ${entry.stageNumber} · Kosakata inti`;
        group = {
          id: entry.themeId,
          title: entry.themeTitle,
          subtitle,
          entries: [],
          memorizedCount: 0,
          accentBg: accent.bg,
          accentText: accent.text,
        };
        map.set(entry.themeId, group);
      }
      group.entries.push(entry);
      if (entry.memorized) group.memorizedCount++;
    }
    return Array.from(map.values());
  }, [allEntries]);

  const memorizedTotal = allEntries.filter((e) => e.memorized).length;

  const activeThemeEntries = useMemo(() => {
    if (activeThemeId === 'all') return allEntries;
    return allEntries.filter((e) => e.themeId === activeThemeId);
  }, [allEntries, activeThemeId]);

  const flashcardDeck = useMemo(() => {
    if (!cardOrder) return activeThemeEntries;
    const byId = new Map(activeThemeEntries.map((e) => [e.vocab.id, e]));
    const ordered = cardOrder.map((id) => byId.get(id)).filter((e): e is VocabEntry => Boolean(e));
    return ordered.length > 0 ? ordered : activeThemeEntries;
  }, [activeThemeEntries, cardOrder]);

  const currentCard = flashcardDeck[Math.min(cardIndex, Math.max(0, flashcardDeck.length - 1))];

  const openFlashcards = (themeId: string) => {
    setActiveThemeId(themeId);
    setCardOrder(null);
    setCardIndex(0);
    setFlipped(false);
    setMode('flashcard');
  };

  const startQuickPractice = (themeId: string) => {
    const pool = themeId === 'all' ? allEntries : allEntries.filter((e) => e.themeId === themeId);
    if (pool.length === 0) return;
    const selected = shuffleArray(pool).slice(0, Math.min(10, pool.length));
    const distractorSource = allEntries.length >= 4 ? allEntries : pool;

    const questions: PracticeQuestion[] = selected.map((entry) => {
      const distractors = shuffleArray(
        distractorSource.filter(
          (cand) =>
            cand.vocab.id !== entry.vocab.id &&
            cand.vocab.meaning.toLowerCase() !== entry.vocab.meaning.toLowerCase()
        )
      )
        .slice(0, 3)
        .map((c) => c.vocab.meaning);

      const options = shuffleArray([entry.vocab.meaning, ...distractors]);
      return {
        entry,
        options,
        correctIndex: options.indexOf(entry.vocab.meaning),
      };
    });

    setActiveThemeId(themeId);
    setPracticeQs(questions);
    setPracticeIdx(0);
    setPracticeChoice(null);
    setPracticeScore(0);
    setPracticeFinished(false);
    setMode('practice');
  };

  const filteredListEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allEntries.filter((e) => {
      if (filter === 'memorized' && !e.memorized) return false;
      if (filter === 'remaining' && e.memorized) return false;
      if (stageFilter !== 'all' && e.stageId !== stageFilter) return false;
      if (q) {
        const hay = `${e.vocab.word} ${e.vocab.reading} ${e.vocab.romaji} ${e.vocab.meaning} ${e.lessonTitle} ${e.vocab.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allEntries, filter, stageFilter, query]);

  const readyStages = useMemo(
    () => curriculum.stages.filter((s) => s.lessons.some((l) => l.isReady)),
    [curriculum]
  );

  const activeThemeLabel =
    activeThemeId === 'all'
      ? `Semua Kosakata (${allEntries.length})`
      : themeGroups.find((g) => g.id === activeThemeId)?.title ?? 'Tema';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#059669] tabular-nums">
            Jalur 2 · Non-JLPT Bebas Akses · {memorizedTotal} / {allEntries.length} hafal
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
            Pusat Kosakata & Latihan Bebas
          </h1>
          <p className="text-sm text-[#475569] max-w-2xl">
            Jelajahi seluruh {allEntries.length} kosakata berdasarkan tema kapan saja tanpa mengikuti urutan pelajaran.
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToRoadmap}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#475569] bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl cursor-pointer self-start md:self-auto whitespace-nowrap shrink-0 min-h-[40px]"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Peta Kurikulum</span>
        </button>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-xl">
          {(
            [
              { id: 'themes', label: 'Kartu Tema', icon: Layers },
              { id: 'flashcard', label: 'Flashcard', icon: BookOpen },
              { id: 'practice', label: 'Latihan Cepat', icon: Zap },
              { id: 'list', label: `Semua Kata (${allEntries.length})`, icon: List },
            ] as Array<{ id: HubMode; label: string; icon: typeof Layers }>
          ).map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (tab.id === 'practice' && practiceQs.length === 0) {
                    startQuickPractice(activeThemeId);
                  } else {
                    setMode(tab.id);
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                  active ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {(mode === 'flashcard' || mode === 'list') && (
          <button
            type="button"
            onClick={() => setHideReading((prev) => !prev)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
              hideReading
                ? 'bg-[#2563EB] text-white border-[#1E40AF]'
                : 'bg-white text-[#0F172A] border-[#E2E8F0] hover:bg-[#F8FAFC]'
            }`}
          >
            {hideReading ? <Eye className="w-3.5 h-3.5" aria-hidden="true" /> : <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>{hideReading ? 'Tampilkan Romaji/Furigana' : 'Sembunyikan Romaji/Furigana'}</span>
          </button>
        )}
      </div>

      {/* ========================================================= */}
      {/* MODE 1: THEMED CARDS (ALL 811 WORDS)                      */}
      {/* ========================================================= */}
      {mode === 'themes' && (
        <div className="space-y-5">
          {/* Quick Free Practice All Banner */}
          <div className="bg-[#059669] border-b-4 border-[#047857] text-white rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#D1FAE5]">Tantangan Acak · Bebas Akses</p>
              <h2 className="font-display text-xl font-extrabold">
                Latihan Campur dari {allEntries.length} Kosakata
              </h2>
              <p className="text-xs text-[#D1FAE5]">
                10 soal pilihan ganda acak berhadiah +25 XP untuk menjaga ingatan harian Anda.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openFlashcards('all')}
                className="px-4 py-2.5 text-xs font-bold text-[#047857] bg-white hover:bg-[#ECFDF5] rounded-xl cursor-pointer min-h-[42px] whitespace-nowrap"
              >
                Flashcard Semua
              </button>
              <button
                type="button"
                onClick={() => startQuickPractice('all')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-xl cursor-pointer min-h-[42px] whitespace-nowrap"
              >
                <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Mulai Latihan Cepat</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {themeGroups.map((group) => {
              const pct = group.entries.length
                ? Math.round((group.memorizedCount / group.entries.length) * 100)
                : 0;
              return (
                <div
                  key={group.id}
                  className="bg-white border border-[#E2E8F0] hover:border-[#93C5FD] rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className={`font-semibold ${group.accentText}`}>{group.subtitle}</span>
                      <span className="font-bold text-[#0F172A] tabular-nums">
                        {group.entries.length} kata
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#0F172A] leading-snug">
                      {group.title}
                    </h3>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-[#64748B] tabular-nums">
                        <span>{group.memorizedCount} hafal</span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-2 bg-[#F1F5F9] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#10B981] rounded-full transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openFlashcards(group.id)}
                      className="px-3 py-2 text-xs font-semibold text-[#1E40AF] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-xl cursor-pointer min-h-[38px]"
                    >
                      Flashcard
                    </button>
                    <button
                      type="button"
                      onClick={() => startQuickPractice(group.id)}
                      className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold text-[#047857] bg-[#ECFDF5] hover:bg-[#D1FAE5] rounded-xl cursor-pointer min-h-[38px]"
                    >
                      <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Latihan</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODE 2: INTERACTIVE FLIP FLASHCARD                        */}
      {/* ========================================================= */}
      {mode === 'flashcard' && currentCard && (
        <div className="max-w-2xl mx-auto space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <select
              aria-label="Pilih tema flashcard"
              value={activeThemeId}
              onChange={(e) => {
                setActiveThemeId(e.target.value);
                setCardOrder(null);
                setCardIndex(0);
                setFlipped(false);
              }}
              className="px-3 py-2 text-xs font-semibold bg-white border border-[#E2E8F0] rounded-xl text-[#0F172A] min-h-[40px] cursor-pointer"
            >
              <option value="all">Semua Kosakata ({allEntries.length})</option>
              {themeGroups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title} ({g.entries.length})
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2 text-xs text-[#64748B] tabular-nums">
              <span>
                Kartu {Math.min(cardIndex + 1, flashcardDeck.length)} / {flashcardDeck.length}
              </span>
              <button
                type="button"
                onClick={() => {
                  setCardOrder(shuffleArray(activeThemeEntries.map((e) => e.vocab.id)));
                  setCardIndex(0);
                  setFlipped(false);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 font-semibold text-[#475569] bg-white border border-[#E2E8F0] hover:bg-[#F8FAFC] rounded-lg cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Acak</span>
              </button>
            </div>
          </div>

          {/* 3D Flippable Card */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Balik kartu flashcard"
            onClick={() => setFlipped((prev) => !prev)}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                setFlipped((prev) => !prev);
              }
            }}
            className="perspective-card cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2563EB]/30 rounded-2xl"
          >
            <div
              className={`relative min-h-[290px] sm:min-h-[320px] preserve-3d transition-transform duration-300 ${
                flipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* Front Face */}
              <div className="absolute inset-0 backface-hidden bg-white border border-[#E2E8F0] border-b-[5px] border-b-[#CBD5E1] rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center text-center space-y-4">
                <p className="text-xs font-medium text-[#64748B]">
                  {currentCard.vocab.category} · Pelajaran {currentCard.lessonCode}
                </p>
                <p className="font-jp text-5xl sm:text-6xl font-bold text-[#0F172A]">
                  {currentCard.vocab.word}
                </p>
                {!hideReading ? (
                  <div className="space-y-0.5">
                    {currentCard.vocab.hasKanji && (
                      <p className="font-jp text-lg font-medium text-[#2563EB]">
                        {currentCard.vocab.reading}
                      </p>
                    )}
                    <p className="text-sm text-[#475569]">{currentCard.vocab.romaji}</p>
                  </div>
                ) : (
                  <p className="text-xs text-[#94A3B8]">Romaji/Furigana disembunyikan</p>
                )}
                <div className="flex items-center gap-2 pt-1" onClick={(e) => e.stopPropagation()}>
                  <AudioButton text={currentCard.vocab.audioText} label="Putar" size="sm" />
                  <AudioButton text={currentCard.vocab.audioText} label="Lambat" slow size="sm" variant="subtle" />
                </div>
                <p className="text-[11px] text-[#94A3B8]">Klik kartu untuk melihat arti</p>
              </div>

              {/* Back Face */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 bg-[#EFF6FF] border border-[#93C5FD] border-b-[5px] border-b-[#2563EB] rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center text-center space-y-4">
                <p className="text-xs font-semibold text-[#1E40AF]">Arti Bahasa Indonesia</p>
                <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A]">
                  {currentCard.vocab.meaning}
                </p>
                <p className="font-jp text-lg font-medium text-[#1E40AF]">
                  {currentCard.vocab.word}
                  {currentCard.vocab.hasKanji ? ` (${currentCard.vocab.reading})` : ''}
                </p>
                {currentCard.vocab.exampleJa && (
                  <div className="bg-white/80 rounded-xl px-4 py-3 text-xs space-y-1 max-w-md">
                    <p className="font-jp text-sm font-medium text-[#0F172A]">
                      {currentCard.vocab.exampleJa}
                    </p>
                    {currentCard.vocab.exampleMeaning && (
                      <p className="text-[#475569]">{currentCard.vocab.exampleMeaning}</p>
                    )}
                  </div>
                )}
                <div onClick={(e) => e.stopPropagation()}>
                  <AudioButton text={currentCard.vocab.audioText} label="Dengar Ulang" size="sm" variant="primary" />
                </div>
              </div>
            </div>
          </div>

          {/* Flashcard Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={cardIndex === 0}
              onClick={() => {
                setCardIndex((prev) => Math.max(0, prev - 1));
                setFlipped(false);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#475569] bg-white border border-[#E2E8F0] rounded-xl disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer min-h-[44px]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Sebelumnya</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleMemorized(currentCard.lessonId, currentCard.vocab.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold rounded-xl border-b-[3px] transition-all cursor-pointer min-h-[44px] ${
                currentCard.memorized
                  ? 'bg-[#10B981] text-white border-[#047857]'
                  : 'bg-white text-[#0F172A] border border-[#E2E8F0] border-b-[#CBD5E1] hover:bg-[#F8FAFC]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>{currentCard.memorized ? 'Sudah Hafal' : 'Tandai Hafal (+5 XP)'}</span>
            </button>

            <button
              type="button"
              disabled={cardIndex >= flashcardDeck.length - 1}
              onClick={() => {
                setCardIndex((prev) => Math.min(flashcardDeck.length - 1, prev + 1));
                setFlipped(false);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-white bg-[#2563EB] hover:bg-[#1D4ED8] border-b-[3px] border-[#1E40AF] rounded-xl disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer min-h-[44px]"
            >
              <span>Berikutnya</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODE 3: QUICK FREE PRACTICE (10 QUESTIONS, +25 XP)        */}
      {/* ========================================================= */}
      {mode === 'practice' && practiceQs.length > 0 && (
        <div className="max-w-2xl mx-auto">
          {practiceFinished ? (
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 text-center space-y-5">
              <CheckCircle2 className="w-12 h-12 text-[#10B981] mx-auto" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-xs font-bold text-[#059669]">Latihan Cepat Selesai · +25 XP</p>
                <h2 className="font-display text-3xl font-extrabold text-[#0F172A] tabular-nums">
                  Skor {practiceScore} / {practiceQs.length}
                </h2>
                <p className="text-sm text-[#475569]">Tema: {activeThemeLabel}</p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => startQuickPractice(activeThemeId)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[#2563EB] hover:bg-[#1D4ED8] border-b-[3px] border-[#1E40AF] rounded-xl cursor-pointer min-h-[44px]"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Main Lagi</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('themes')}
                  className="px-5 py-2.5 text-sm font-semibold text-[#475569] bg-white border border-[#E2E8F0] rounded-xl cursor-pointer min-h-[44px]"
                >
                  Pilih Tema Lain
                </button>
              </div>
            </div>
          ) : (() => {
            const q = practiceQs[practiceIdx];
            const answered = practiceChoice !== null;
            const isCorrect = practiceChoice === q.correctIndex;
            const isLast = practiceIdx >= practiceQs.length - 1;
            return (
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between text-xs text-[#64748B] tabular-nums">
                  <span className="font-semibold text-[#059669]">
                    Latihan Cepat · {activeThemeLabel}
                  </span>
                  <span>
                    Soal {practiceIdx + 1} / {practiceQs.length}
                  </span>
                </div>

                <div className="text-center space-y-3 py-2">
                  <p className="text-xs text-[#64748B]">Apa arti kosakata berikut?</p>
                  <p className="font-jp text-4xl sm:text-5xl font-bold text-[#0F172A]">
                    {q.entry.vocab.word}
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <AudioButton text={q.entry.vocab.audioText} label="Putar Audio" size="sm" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {q.options.map((opt, idx) => {
                    const right = idx === q.correctIndex;
                    const picked = practiceChoice === idx;
                    let cls =
                      'bg-white border-[#E2E8F0] text-[#0F172A] hover:border-[#2563EB] cursor-pointer';
                    if (answered) {
                      if (right) cls = 'bg-[#ECFDF5] border-[#10B981] text-[#047857]';
                      else if (picked) cls = 'bg-[#FEF2F2] border-[#DC2626] text-[#B91C1C]';
                      else cls = 'bg-[#F8FAFC] border-[#E2E8F0] text-[#94A3B8]';
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={answered}
                        onClick={() => {
                          if (answered) return;
                          setPracticeChoice(idx);
                          if (idx === q.correctIndex) setPracticeScore((s) => s + 1);
                        }}
                        className={`p-4 rounded-xl border text-sm font-semibold text-left flex items-center justify-between gap-2 min-h-[56px] transition-colors ${cls}`}
                      >
                        <span>{opt}</span>
                        {answered && right && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                        {answered && picked && !right && <XCircle className="w-4 h-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {answered && (
                  <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs space-y-1">
                    <p className={`font-bold ${isCorrect ? 'text-[#059669]' : 'text-[#B91C1C]'}`}>
                      {isCorrect ? 'Benar!' : 'Kurang tepat'}
                    </p>
                    <p className="text-[#0F172A]">
                      <span className="font-jp font-semibold">{q.entry.vocab.word}</span> (
                      {q.entry.vocab.reading} / {q.entry.vocab.romaji}) ={' '}
                      <strong>{q.entry.vocab.meaning}</strong>
                    </p>
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={!answered}
                    onClick={() => {
                      if (isLast) {
                        setPracticeFinished(true);
                        onCompleteQuickPractice();
                      } else {
                        setPracticeIdx((p) => p + 1);
                        setPracticeChoice(null);
                      }
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[#2563EB] hover:bg-[#1D4ED8] border-b-[3px] border-[#1E40AF] disabled:bg-[#CBD5E1] disabled:border-[#94A3B8] disabled:cursor-not-allowed rounded-xl cursor-pointer min-h-[44px]"
                  >
                    <span>{isLast ? 'Lihat Hasil (+25 XP)' : 'Lanjut'}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ========================================================= */}
      {/* MODE 4: FULL SEARCHABLE TABLE (811 WORDS)                 */}
      {/* ========================================================= */}
      {mode === 'list' && (
        <div className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-xl">
                {(
                  [
                    ['all', `Semua (${allEntries.length})`],
                    ['memorized', `Hafal (${memorizedTotal})`],
                    ['remaining', `Belum (${allEntries.length - memorizedTotal})`],
                  ] as Array<[VocabFilter, string]>
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setFilter(val)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] tabular-nums ${
                      filter === val ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <select
                aria-label="Filter tahap"
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value)}
                className="px-3 py-2 text-xs font-medium bg-white border border-[#E2E8F0] rounded-xl text-[#0F172A] min-h-[40px] cursor-pointer"
              >
                <option value="all">Semua Tahap</option>
                {readyStages.map((s) => (
                  <option key={s.id} value={s.id}>
                    Tahap {s.stageNumber}: {s.shortTitle}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative w-full lg:w-72">
              <Search
                className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari kata, romaji, atau arti..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-xl text-[#0F172A] placeholder:text-[#64748B] min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
              />
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
            {filteredListEntries.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <p className="font-display text-base font-bold text-[#0F172A]">
                  Tidak ada kosakata ditemukan
                </p>
                <p className="text-sm text-[#64748B]">
                  Coba ubah kata kunci pencarian atau filter status hafalan.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                      <th className="py-3 px-4">Kata Jepang</th>
                      <th className="py-3 px-4">Bacaan & Romaji</th>
                      <th className="py-3 px-4">Arti Indonesia</th>
                      <th className="py-3 px-4 hidden md:table-cell">Tema</th>
                      <th className="py-3 px-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {filteredListEntries.map((entry) => (
                      <tr key={entry.vocab.id} className="hover:bg-[#F8FAFC] transition-colors">
                        <td className="py-3 px-4">
                          <span className="font-jp text-lg font-bold text-[#0F172A]">
                            {entry.vocab.word}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {!hideReading ? (
                            <div className="text-xs space-y-0.5">
                              {entry.vocab.hasKanji && (
                                <p className="font-jp text-[#2563EB] font-medium">
                                  {entry.vocab.reading}
                                </p>
                              )}
                              <p className="text-[#475569]">{entry.vocab.romaji}</p>
                            </div>
                          ) : (
                            <span className="text-xs text-[#94A3B8]">Disembunyikan</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-sm text-[#0F172A] font-medium">
                          {entry.vocab.meaning}
                        </td>
                        <td className="py-3 px-4 hidden md:table-cell text-xs text-[#64748B] tabular-nums">
                          {entry.vocab.category} · Pelajaran {entry.lessonCode}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-end gap-2">
                            <AudioButton text={entry.vocab.audioText} size="sm" />
                            <button
                              type="button"
                              onClick={() => onToggleMemorized(entry.lessonId, entry.vocab.id)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] ${
                                entry.memorized
                                  ? 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]'
                                  : 'bg-white text-[#475569] border-[#E2E8F0] hover:text-[#0F172A]'
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{entry.memorized ? 'Hafal' : 'Tandai'}</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
