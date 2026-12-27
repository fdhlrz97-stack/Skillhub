import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Trash2, XCircle } from 'lucide-react';
import type { WeakQuestionRecord } from '../types/curriculum';
import { AudioButton } from './AudioButton';

interface WeakItemsViewProps {
  weakQuestions: Record<string, WeakQuestionRecord>;
  onResolveQuestion: (questionId: string) => void;
  onClearAll: () => void;
  onGoToRoadmap: () => void;
}

export function WeakItemsView({
  weakQuestions,
  onResolveQuestion,
  onClearAll,
  onGoToRoadmap,
}: WeakItemsViewProps) {
  const items = useMemo(
    () =>
      Object.values(weakQuestions).sort((a, b) => {
        if (b.missCount !== a.missCount) return b.missCount - a.missCount;
        return b.lastMissedAt.localeCompare(a.lastMissedAt);
      }),
    [weakQuestions]
  );

  const [practicing, setPracticing] = useState(false);
  const [drillItems, setDrillItems] = useState<WeakQuestionRecord[]>([]);
  const [idx, setIdx] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [clearedInSession, setClearedInSession] = useState(0);
  const [confirmClear, setConfirmClear] = useState(false);

  const startPractice = () => {
    setDrillItems(items);
    setIdx(0);
    setChosen(null);
    setClearedInSession(0);
    setPracticing(true);
  };

  if (practicing && drillItems.length > 0) {
    const current = drillItems[idx];
    const hasAnswered = chosen !== null;
    const isCorrect = current && chosen === current.correctIndex;
    const isLast = idx >= drillItems.length - 1;

    const handleChoose = (optIdx: number) => {
      if (hasAnswered || !current) return;
      setChosen(optIdx);
      if (optIdx === current.correctIndex) {
        setClearedInSession((prev) => prev + 1);
        onResolveQuestion(current.questionId);
      }
    };

    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#1E3A8A] tabular-nums">
              Latihan Ulang Materi Lemah · Soal {idx + 1} / {drillItems.length}
            </p>
            <h1 className="font-display text-2xl font-bold text-[#0F172A]">Ulangi Soal yang Salah</h1>
          </div>
          <button
            type="button"
            onClick={() => setPracticing(false)}
            className="text-xs font-medium text-[#475569] hover:text-[#0F172A] underline cursor-pointer"
          >
            Selesai
          </button>
        </div>

        <div className="bg-white border border-[#E2E6EC] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <p className="text-xs text-[#64748B] tabular-nums">
              Pelajaran {current.lessonCode} · {current.topic} · Salah {current.missCount}×
            </p>
            <h2 className="font-display text-lg font-semibold text-[#0F172A]">{current.prompt}</h2>
            {(current.japaneseStimulus || current.audioText) && (
              <div className="flex flex-wrap items-center gap-4 pt-2">
                {current.japaneseStimulus && (
                  <span className="font-jp text-3xl font-bold text-[#0F172A]">{current.japaneseStimulus}</span>
                )}
                {current.audioText && <AudioButton text={current.audioText} label="Putar Audio" size="sm" />}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {current.options.map((opt, optIdx) => {
              const isRight = optIdx === current.correctIndex;
              const isPicked = chosen === optIdx;
              let cls = 'bg-white border-[#E2E6EC] text-[#0F172A] hover:border-[#1E3A8A] cursor-pointer';
              if (hasAnswered) {
                if (isRight) cls = 'bg-[#047857]/10 border-[#047857] text-[#047857] cursor-default';
                else if (isPicked) cls = 'bg-[#B91C1C]/10 border-[#B91C1C] text-[#B91C1C] cursor-default';
                else cls = 'bg-[#F7F8FA] border-[#E2E6EC] text-[#64748B] cursor-default';
              }
              return (
                <button
                  key={optIdx}
                  type="button"
                  disabled={hasAnswered}
                  onClick={() => handleChoose(optIdx)}
                  className={`p-4 rounded-lg border text-left flex items-center justify-between gap-2 min-h-[56px] transition-colors ${cls}`}
                >
                  <span className="font-jp text-base font-medium">{opt}</span>
                  {hasAnswered && isRight && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  {hasAnswered && isPicked && !isRight && <XCircle className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>

          {hasAnswered && (
            <div className={`p-4 rounded-lg border space-y-1 ${isCorrect ? 'bg-[#047857]/6 border-[#047857]/30' : 'bg-[#B91C1C]/6 border-[#B91C1C]/30'}`}>
              <p className={`text-xs font-semibold ${isCorrect ? 'text-[#047857]' : 'text-[#B91C1C]'}`}>
                {isCorrect ? 'Berhasil dijawab benar — dihapus dari Materi Lemah' : 'Masih kurang tepat — tetap disimpan untuk diulang'}
              </p>
              <p className="text-sm text-[#0F172A] leading-relaxed">{current.explanation}</p>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-[#64748B] tabular-nums">
              Dikuasai di sesi ini: {clearedInSession}
            </span>
            <button
              type="button"
              disabled={!hasAnswered}
              onClick={() => {
                if (isLast) {
                  setPracticing(false);
                } else {
                  setIdx((prev) => prev + 1);
                  setChosen(null);
                }
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1E3A8A] hover:bg-[#172E6E] disabled:bg-[#CBD5E1] disabled:cursor-not-allowed rounded-lg cursor-pointer min-h-[44px]"
            >
              <span>{isLast ? 'Selesai Latihan' : 'Soal Berikutnya'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#1E3A8A] tabular-nums">
            {items.length} soal tercatat untuk ditinjau ulang
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#0F172A]">
            Ulangi Materi Lemah
          </h1>
          <p className="text-sm text-[#475569]">
            Setiap soal yang dijawab salah pada Evaluasi Akhir Bab maupun Simulasi Ujian N5 otomatis tersimpan di sini agar mudah diulang.
          </p>
        </div>

        {items.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={startPractice}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-lg cursor-pointer min-h-[44px] whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Mulai Latihan Ulang</span>
            </button>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="bg-white border border-[#E2E6EC] rounded-xl p-10 text-center space-y-3">
          <CheckCircle2 className="w-10 h-10 text-[#047857] mx-auto" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-[#0F172A]">Tidak ada materi lemah saat ini</h2>
          <p className="text-sm text-[#475569] max-w-md mx-auto">
            Bagus sekali! Lanjutkan belajar dan kerjakan Evaluasi Akhir Bab di Peta Belajar. Jika ada jawaban yang meleset, soalnya akan otomatis muncul di sini.
          </p>
          <button
            type="button"
            onClick={onGoToRoadmap}
            className="mt-2 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#1E3A8A] border border-[#1E3A8A]/30 hover:bg-[#1E3A8A]/6 rounded-lg cursor-pointer min-h-[40px]"
          >
            <span>Buka Peta Belajar</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-white border border-[#E2E6EC] rounded-xl divide-y divide-[#E2E6EC]">
            {items.map((item) => (
              <div key={item.questionId} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] tabular-nums">
                    <span className="font-medium text-[#B91C1C]">Salah {item.missCount}×</span>
                    <span aria-hidden="true">·</span>
                    <span>Pelajaran {item.lessonCode}: {item.lessonTitle}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.topic}</span>
                  </div>
                  <p className="text-sm font-semibold text-[#0F172A]">{item.prompt}</p>
                  {item.japaneseStimulus && (
                    <p className="font-jp text-xl font-bold text-[#0F172A]">{item.japaneseStimulus}</p>
                  )}
                  <p className="text-xs text-[#475569]">
                    Jawaban benar: <span className="font-jp font-semibold text-[#047857]">{item.options[item.correctIndex]}</span>
                  </p>
                  <p className="text-xs text-[#64748B] leading-relaxed">{item.explanation}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {item.audioText && <AudioButton text={item.audioText} size="sm" />}
                  <button
                    type="button"
                    onClick={() => onResolveQuestion(item.questionId)}
                    className="px-3 py-1.5 text-xs font-medium text-[#047857] bg-[#047857]/8 hover:bg-[#047857]/15 border border-[#047857]/30 rounded-lg cursor-pointer min-h-[34px] whitespace-nowrap"
                  >
                    Tandai Paham
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#B91C1C] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Kosongkan daftar materi lemah</span>
              </button>
            ) : (
              <div className="flex items-center gap-3 text-xs">
                <span className="text-[#B91C1C] font-medium">Yakin hapus semua catatan salah?</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                  }}
                  className="px-3 py-1.5 font-medium text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-lg cursor-pointer"
                >
                  Ya, Hapus
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-1.5 font-medium text-[#475569] border border-[#E2E6EC] rounded-lg cursor-pointer"
                >
                  Batal
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
