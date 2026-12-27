import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, RotateCcw } from 'lucide-react';
import type { Lesson, VocabItem } from '../types/curriculum';
import { AudioButton } from './AudioButton';

interface VocabStepProps {
  lesson: Lesson;
  memorizedIds: string[];
  drillPassed: boolean;
  onToggleMemorized: (vocabId: string) => void;
  onDrillPassed: () => void;
  onProceedToQuiz: () => void;
  onAudioError: (msg: string) => void;
  stepTitle?: string;
  nextLabel?: string;
  nextStepName?: string;
}

function deterministicShuffle<T>(arr: T[], seedOffset = 0): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = (i * 7 + 3 + seedOffset) % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function VocabStep({
  lesson,
  memorizedIds,
  drillPassed,
  onToggleMemorized,
  onDrillPassed,
  onProceedToQuiz,
  onAudioError,
  stepTitle,
  nextLabel = 'Lanjut ke Evaluasi Akhir',
  nextStepName = 'Langkah 3 (Evaluasi Akhir Bab)',
}: VocabStepProps) {
  const vocabList = lesson.mandatory_vocab;
  const memorizedSet = useMemo(() => new Set(memorizedIds), [memorizedIds]);
  const memorizedCount = vocabList.filter((v) => memorizedSet.has(v.id)).length;
  const allMemorized = memorizedCount === vocabList.length && vocabList.length > 0;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [hideReading, setHideReading] = useState(false);
  const [showDrill, setShowDrill] = useState(false);

  // Matching mini-drill state
  const rounds = useMemo(() => {
    const chunks: VocabItem[][] = [];
    const chunkSize = 5;
    for (let i = 0; i < vocabList.length; i += chunkSize) {
      chunks.push(vocabList.slice(i, i + chunkSize));
    }
    return chunks;
  }, [vocabList]);

  const [roundIdx, setRoundIdx] = useState(0);
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [mismatchPair, setMismatchPair] = useState<{ left: string; right: string } | null>(null);
  const [mistakes, setMistakes] = useState(0);

  const activeRoundItems = rounds[roundIdx] ?? [];
  const shuffledMeanings = useMemo(
    () => deterministicShuffle(activeRoundItems, roundIdx + 2),
    [activeRoundItems, roundIdx]
  );

  const currentCard = vocabList[currentIndex] ?? vocabList[0];
  const isCurrentMemorized = currentCard ? memorizedSet.has(currentCard.id) : false;

  const handleSelectCard = (idx: number) => {
    setCurrentIndex(idx);
    setRevealed(false);
  };

  const handleMarkAndNext = () => {
    if (!currentCard) return;
    if (!isCurrentMemorized) {
      onToggleMemorized(currentCard.id);
    }
    if (currentIndex < vocabList.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setRevealed(false);
    }
  };

  const handleRightClick = (rightItem: VocabItem) => {
    if (!selectedLeftId || matchedIds.includes(rightItem.id)) return;

    if (selectedLeftId === rightItem.id) {
      const nextMatched = [...matchedIds, rightItem.id];
      setMatchedIds(nextMatched);
      setSelectedLeftId(null);
      setMismatchPair(null);

      if (nextMatched.length === activeRoundItems.length) {
        if (roundIdx < rounds.length - 1) {
          setTimeout(() => {
            setRoundIdx((prev) => prev + 1);
            setMatchedIds([]);
            setSelectedLeftId(null);
          }, 350);
        } else {
          onDrillPassed();
        }
      }
    } else {
      setMistakes((prev) => prev + 1);
      setMismatchPair({ left: selectedLeftId, right: rightItem.id });
      setTimeout(() => setMismatchPair(null), 500);
    }
  };

  const handleResetDrill = () => {
    setRoundIdx(0);
    setMatchedIds([]);
    setSelectedLeftId(null);
    setMismatchPair(null);
    setMistakes(0);
  };

  return (
    <div className="space-y-8">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0F172A]">
            {stepTitle ?? `Langkah 2 · Kosakata Bab Ini (${vocabList.length} kata)`}
          </h2>
          <p className="text-sm text-[#475569] mt-0.5 tabular-nums">
            Tandai semua kata sebagai "Sudah Hafal" ({memorizedCount}/{vocabList.length}) lalu selesaikan latihan mencocokkan kata.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setHideReading((prev) => !prev)}
          className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors self-start md:self-auto whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40 ${
            hideReading
              ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
              : 'bg-white text-[#0F172A] border-[#E2E6EC] hover:bg-[#F7F8FA]'
          }`}
        >
          {hideReading ? <Eye className="w-3.5 h-3.5" aria-hidden="true" /> : <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />}
          <span>{hideReading ? 'Tampilkan Romaji/Furigana' : 'Sembunyikan Romaji/Furigana'}</span>
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="flex items-center gap-1 p-1 bg-[#E9EDF3] rounded-lg self-start w-fit">
        <button
          type="button"
          onClick={() => setShowDrill(false)}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] tabular-nums ${
            !showDrill ? 'bg-white text-[#0F172A]' : 'text-[#475569] hover:text-[#0F172A]'
          }`}
        >
          Flashcard ({memorizedCount}/{vocabList.length})
        </button>
        <button
          type="button"
          onClick={() => setShowDrill(true)}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] ${
            showDrill ? 'bg-white text-[#0F172A]' : 'text-[#475569] hover:text-[#0F172A]'
          }`}
        >
          Latihan {drillPassed ? '· Selesai' : ''}
        </button>
      </div>

      {!showDrill ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Flashcard */}
          <div className="lg:col-span-7 space-y-4">
            {currentCard && (
              <div
                onClick={() => setRevealed((prev) => !prev)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setRevealed((prev) => !prev);
                  }
                }}
                aria-label="Kartu kosakata. Klik untuk melihat atau menyembunyikan arti."
                className="bg-white border border-[#E2E6EC] hover:border-[#1E3A8A]/45 rounded-xl p-8 sm:p-10 min-h-[300px] flex flex-col items-center justify-center text-center transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40"
              >
                <p className="text-xs text-[#64748B] mb-5 tabular-nums">
                  Kartu {currentIndex + 1} dari {vocabList.length} · {currentCard.category}
                </p>

                <p className="font-jp text-5xl sm:text-6xl font-bold text-[#0F172A] tracking-wide">
                  {currentCard.word}
                </p>

                {!hideReading ? (
                  <div className="mt-4 space-y-0.5">
                    {currentCard.hasKanji && (
                      <p className="font-jp text-base font-medium text-[#1E3A8A]">{currentCard.reading}</p>
                    )}
                    <p className="text-sm text-[#475569]">{currentCard.romaji}</p>
                  </div>
                ) : (
                  <p className="mt-4 text-xs text-[#64748B]">Romaji/Furigana disembunyikan</p>
                )}

                <div className="mt-6 flex items-center gap-2">
                  <AudioButton text={currentCard.audioText} label="Putar" size="sm" onError={onAudioError} />
                  <AudioButton text={currentCard.audioText} label="Lambat" slow size="sm" variant="subtle" onError={onAudioError} />
                </div>

                <div className="mt-7 pt-5 border-t border-[#E2E6EC] w-full max-w-sm">
                  {revealed ? (
                    <p className="font-display text-lg font-bold text-[#0F172A]">{currentCard.meaning}</p>
                  ) : (
                    <p className="text-xs text-[#64748B]">Ketuk kartu untuk melihat arti Bahasa Indonesia</p>
                  )}
                </div>
              </div>
            )}

            {/* Flashcard Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => handleSelectCard(currentIndex - 1)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white border border-[#E2E6EC] rounded-lg text-[#0F172A] hover:bg-[#F7F8FA] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer min-h-[40px]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sebelumnya</span>
                </button>
                <button
                  type="button"
                  disabled={currentIndex >= vocabList.length - 1}
                  onClick={() => handleSelectCard(currentIndex + 1)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white border border-[#E2E6EC] rounded-lg text-[#0F172A] hover:bg-[#F7F8FA] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer min-h-[40px]"
                >
                  <span>Berikutnya</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => currentCard && onToggleMemorized(currentCard.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer min-h-[40px] ${
                  isCurrentMemorized
                    ? 'bg-[#047857]/10 text-[#047857] border-[#047857]/35 hover:bg-[#047857]/15'
                    : 'bg-[#1E3A8A] text-white border-[#1E3A8A] hover:bg-[#172E6E]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isCurrentMemorized ? 'Sudah Hafal (Batalkan)' : 'Tandai Sudah Hafal'}</span>
              </button>
            </div>

            {!isCurrentMemorized && currentIndex < vocabList.length - 1 && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleMarkAndNext}
                  className="text-xs font-medium text-[#1E3A8A] hover:underline cursor-pointer"
                >
                  Tandai hafal & langsung ke kata berikutnya
                </button>
              </div>
            )}
          </div>

          {/* Vocabulary Checklist */}
          <div className="lg:col-span-5 bg-white border border-[#E2E6EC] rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E2E6EC] flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#0F172A]">Daftar Kosakata Pelajaran {lesson.code}</h3>
              <span className="text-xs text-[#64748B] tabular-nums">{memorizedCount}/{vocabList.length} hafal</span>
            </div>
            <div className="divide-y divide-[#E2E6EC]">
              {vocabList.map((item, idx) => {
                const mem = memorizedSet.has(item.id);
                const active = idx === currentIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectCard(idx)}
                    className={`w-full px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      active ? 'bg-[#1E3A8A]/6' : 'hover:bg-[#F7F8FA]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="font-jp text-base font-semibold text-[#0F172A]">{item.word}</span>
                        {!hideReading && (
                          <span className="text-xs text-[#64748B] truncate">{item.romaji}</span>
                        )}
                      </div>
                      <p className="text-xs text-[#475569] truncate">{item.meaning}</p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-xs whitespace-nowrap shrink-0 ${
                        mem ? 'text-[#047857] font-medium' : 'text-[#64748B]'
                      }`}
                    >
                      <CheckCircle2 className={`w-3.5 h-3.5 ${mem ? 'text-[#047857]' : 'text-[#CBD5E1]'}`} aria-hidden="true" />
                      <span>{mem ? 'Hafal' : 'Belum'}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Mini-Drill Mencocokkan Kata */
        <div className="bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-6">
          {!allMemorized ? (
            <div className="py-10 text-center space-y-3 max-w-md mx-auto">
              <p className="font-display text-lg font-bold text-[#0F172A]">
                Selesaikan Hafalan Terlebih Dahulu
              </p>
              <p className="text-sm text-[#475569] leading-relaxed tabular-nums">
                Anda telah menandai {memorizedCount} dari {vocabList.length} kata sebagai "Sudah Hafal". Tandai seluruh kata di tab Flashcard untuk membuka latihan mencocokkan kata.
              </p>
              <button
                type="button"
                onClick={() => setShowDrill(false)}
                className="mt-2 inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-lg cursor-pointer min-h-[40px]"
              >
                Kembali ke Flashcard
              </button>
            </div>
          ) : drillPassed ? (
            <div className="py-8 text-center space-y-4 max-w-md mx-auto">
              <CheckCircle2 className="w-10 h-10 text-[#047857] mx-auto" aria-hidden="true" />
              <div className="space-y-1">
                <h3 className="font-display text-xl font-bold text-[#0F172A]">Latihan Selesai</h3>
                <p className="text-sm text-[#475569]">
                  Seluruh {vocabList.length} kosakata pelajaran ini telah dicocokkan dengan benar. {nextStepName} sudah siap dibuka.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleResetDrill}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#0F172A] bg-white border border-[#E2E6EC] hover:bg-[#F7F8FA] rounded-lg cursor-pointer min-h-[40px]"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Latihan Ulang</span>
                </button>
                <button
                  type="button"
                  onClick={onProceedToQuiz}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-medium text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-lg cursor-pointer min-h-[40px]"
                >
                  <span>{nextLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold text-[#0F172A] tabular-nums">
                    Latihan Mencocokkan Kata · Putaran {roundIdx + 1} dari {rounds.length}
                  </h3>
                  <p className="text-xs text-[#475569] mt-0.5">
                    Pilih kata Jepang di kiri, lalu klik arti Bahasa Indonesia yang cocok di kanan.
                  </p>
                </div>
                <span className="text-xs text-[#64748B] tabular-nums whitespace-nowrap shrink-0">
                  Cocok: {matchedIds.length}/{activeRoundItems.length} · Salah: {mistakes}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2.5">
                  <p className="text-xs font-medium text-[#64748B]">Kosakata Jepang</p>
                  {activeRoundItems.map((item) => {
                    const matched = matchedIds.includes(item.id);
                    const selected = selectedLeftId === item.id;
                    const wrong = mismatchPair?.left === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={matched}
                        onClick={() => setSelectedLeftId(item.id)}
                        className={`w-full px-4 py-3 rounded-lg border text-left flex items-center justify-between transition-colors min-h-[52px] cursor-pointer ${
                          matched
                            ? 'bg-[#047857]/8 border-[#047857]/30 text-[#047857] cursor-default'
                            : wrong
                            ? 'bg-[#B91C1C]/8 border-[#B91C1C] text-[#B91C1C]'
                            : selected
                            ? 'bg-[#1E3A8A]/8 border-[#1E3A8A] text-[#1E3A8A]'
                            : 'bg-white border-[#E2E6EC] hover:border-[#1E3A8A]/45 text-[#0F172A]'
                        }`}
                      >
                        <div>
                          <span className="font-jp text-lg font-semibold">{item.word}</span>
                          {!hideReading && !matched && (
                            <span className="ml-2 text-xs text-[#64748B]">{item.romaji}</span>
                          )}
                        </div>
                        {matched && <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs font-medium text-[#64748B]">Arti Bahasa Indonesia</p>
                  {shuffledMeanings.map((item) => {
                    const matched = matchedIds.includes(item.id);
                    const wrong = mismatchPair?.right === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={matched || !selectedLeftId}
                        onClick={() => handleRightClick(item)}
                        className={`w-full px-4 py-3 rounded-lg border text-left flex items-center justify-between transition-colors min-h-[52px] ${
                          matched
                            ? 'bg-[#047857]/8 border-[#047857]/30 text-[#047857] cursor-default'
                            : wrong
                            ? 'bg-[#B91C1C]/8 border-[#B91C1C] text-[#B91C1C] cursor-pointer'
                            : selectedLeftId
                            ? 'bg-white border-[#E2E6EC] hover:border-[#1E3A8A] text-[#0F172A] cursor-pointer'
                            : 'bg-[#F7F8FA] border-[#E2E6EC] text-[#64748B] cursor-not-allowed'
                        }`}
                      >
                        <span className="text-sm font-medium">{item.meaning}</span>
                        {matched && <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Footer gating CTA */}
      <div className="pt-4 border-t border-[#E2E6EC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-xs text-[#64748B]">
          {drillPassed
            ? `Semua kosakata sudah dikuasai. Silakan lanjut ke ${nextStepName}.`
            : allMemorized
            ? `Semua kosakata sudah ditandai hafal! Selesaikan latihan mencocokkan untuk membuka ${nextStepName}.`
            : `Tandai ${vocabList.length - memorizedCount} kosakata lagi untuk membuka latihan mencocokkan.`}
        </p>

        {drillPassed ? (
          <button
            type="button"
            onClick={onProceedToQuiz}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-lg transition-colors cursor-pointer min-h-[44px] whitespace-nowrap shrink-0"
          >
            <span>{nextLabel}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            disabled={!allMemorized}
            onClick={() => setShowDrill(true)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1E3A8A] hover:bg-[#172E6E] disabled:bg-[#CBD5E1] disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer min-h-[44px] whitespace-nowrap shrink-0"
          >
            <span>Mulai Latihan Mencocokkan</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
