import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import type { Lesson, RenshuuItem, RenshuuOrderItem, RenshuuTier } from '../types/curriculum';
import { AudioButton } from './AudioButton';

interface RenshuuStepProps {
  lesson: Lesson;
  completed: boolean;
  onComplete: () => void;
  onAudioError: (msg: string) => void;
}

const TIER_META: Array<{ id: RenshuuTier; title: string; subtitle: string }> = [
  { id: 'A', title: 'Latihan A · Dasar', subtitle: 'Melengkapi bagian kalimat dengan pilihan yang tepat' },
  { id: 'B', title: 'Latihan B · Penerapan', subtitle: 'Ubah bentuk kalimat dan susun blok kata menjadi kalimat utuh' },
  { id: 'C', title: 'Latihan C · Konteks', subtitle: 'Pilih respons yang paling sesuai dalam situasi sehari-hari' },
];

export function RenshuuStep({
  lesson,
  completed,
  onComplete,
  onAudioError,
}: RenshuuStepProps) {
  const items = lesson.textbook?.renshuu ?? [];
  const [activeTier, setActiveTier] = useState<RenshuuTier>('A');
  const [solvedMap, setSolvedMap] = useState<Record<string, boolean>>(() => {
    if (!completed) return {};
    const init: Record<string, boolean> = {};
    for (const item of items) init[item.id] = true;
    return init;
  });

  // Track chosen option index for choice questions
  const [choiceMap, setChoiceMap] = useState<Record<string, number>>({});
  // Track selected token indices for word-block ordering questions
  const [orderMap, setOrderMap] = useState<Record<string, number[]>>({});
  const [orderCheckedMap, setOrderCheckedMap] = useState<Record<string, 'correct' | 'wrong' | null>>({});

  const byTier = useMemo(
    () => ({
      A: items.filter((i) => i.tier === 'A'),
      B: items.filter((i) => i.tier === 'B'),
      C: items.filter((i) => i.tier === 'C'),
    }),
    [items]
  );

  const isTierDone = (tier: RenshuuTier) => {
    const list = byTier[tier];
    return list.length === 0 || list.every((i) => solvedMap[i.id]);
  };

  const allDone = isTierDone('A') && isTierDone('B') && isTierDone('C');
  const solvedCount = items.filter((i) => solvedMap[i.id]).length;

  const handleChoose = (item: Extract<RenshuuItem, { kind: 'choice' }>, optIdx: number) => {
    setChoiceMap((prev) => ({ ...prev, [item.id]: optIdx }));
    if (optIdx === item.correctIndex) {
      setSolvedMap((prev) => ({ ...prev, [item.id]: true }));
    }
  };

  const handleAddToken = (item: RenshuuOrderItem, tokenIdx: number) => {
    if (solvedMap[item.id]) return;
    const current = orderMap[item.id] ?? [];
    if (current.includes(tokenIdx)) return;
    setOrderMap((prev) => ({ ...prev, [item.id]: [...current, tokenIdx] }));
    setOrderCheckedMap((prev) => ({ ...prev, [item.id]: null }));
  };

  const handleRemoveToken = (item: RenshuuOrderItem, posIdx: number) => {
    if (solvedMap[item.id]) return;
    const current = orderMap[item.id] ?? [];
    setOrderMap((prev) => ({
      ...prev,
      [item.id]: current.filter((_, i) => i !== posIdx),
    }));
    setOrderCheckedMap((prev) => ({ ...prev, [item.id]: null }));
  };

  const handleResetOrder = (item: RenshuuOrderItem) => {
    setOrderMap((prev) => ({ ...prev, [item.id]: [] }));
    setOrderCheckedMap((prev) => ({ ...prev, [item.id]: null }));
  };

  const handleCheckOrder = (item: RenshuuOrderItem) => {
    const current = orderMap[item.id] ?? [];
    const built = current.map((idx) => item.tokens[idx]);
    const isMatch =
      built.length === item.correctOrder.length &&
      built.every((tok, idx) => tok === item.correctOrder[idx]);
    if (isMatch) {
      setOrderCheckedMap((prev) => ({ ...prev, [item.id]: 'correct' }));
      setSolvedMap((prev) => ({ ...prev, [item.id]: true }));
    } else {
      setOrderCheckedMap((prev) => ({ ...prev, [item.id]: 'wrong' }));
    }
  };

  const currentItems = byTier[activeTier];
  const activeMeta = TIER_META.find((m) => m.id === activeTier) ?? TIER_META[0];

  const handleNextTierOrFinish = () => {
    if (activeTier === 'A') {
      setActiveTier('B');
    } else if (activeTier === 'B') {
      setActiveTier('C');
    } else if (allDone) {
      onComplete();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0F172A]">
            Langkah 4 · Latihan Pemahaman (A → B → C)
          </h2>
          <p className="text-sm text-[#475569] mt-0.5 tabular-nums">
            Selesaikan seluruh latihan A, B, dan C ({solvedCount}/{items.length} benar) untuk membuka Evaluasi Akhir Bab.
          </p>
        </div>
        {(completed || allDone) && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#047857] whitespace-nowrap shrink-0">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Latihan selesai</span>
          </span>
        )}
      </div>

      {/* A -> B -> C Sub-Tier Switcher */}
      <div className="grid grid-cols-3 gap-2">
        {TIER_META.map((tier) => {
          const active = activeTier === tier.id;
          const done = isTierDone(tier.id);
          return (
            <button
              key={tier.id}
              type="button"
              onClick={() => setActiveTier(tier.id)}
              className={`px-3.5 py-2.5 rounded-lg border text-left transition-colors flex items-center justify-between gap-2 min-h-[46px] cursor-pointer ${
                active
                  ? 'bg-white border-[#2563EB] text-[#0F172A]'
                  : done
                  ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                  : 'bg-white border-[#E2E6EC] text-[#475569] hover:border-[#2563EB]/40'
              }`}
            >
              <span className="text-xs font-semibold truncate">{tier.title}</span>
              {done && <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      <p className="text-xs text-[#64748B]">{activeMeta.subtitle}</p>

      {/* Exercises List */}
      <div className="space-y-4">
        {currentItems.map((item) => {
          if (item.kind === 'choice') {
            const chosen = choiceMap[item.id];
            const isSolved = Boolean(solvedMap[item.id]);
            const isWrongAttempt = chosen !== undefined && chosen !== item.correctIndex;

            return (
              <div
                key={item.id}
                className="bg-white border border-[#E2E6EC] rounded-xl p-5 sm:p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-[#2563EB]">{item.label}</p>
                    <h3 className="font-display text-base font-bold text-[#0F172A] leading-snug">
                      {item.prompt}
                    </h3>
                    {item.japaneseStimulus && (
                      <p className="font-jp text-xl font-bold text-[#0F172A] pt-1">
                        {item.japaneseStimulus}
                      </p>
                    )}
                  </div>
                  {item.audioText && (
                    <AudioButton text={item.audioText} size="sm" onError={onAudioError} />
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {item.options.map((opt, optIdx) => {
                    const selected = chosen === optIdx;
                    const right = optIdx === item.correctIndex;

                    let style =
                      'bg-white border-[#E2E6EC] text-[#0F172A] hover:border-[#2563EB] cursor-pointer';
                    if (isSolved && right) {
                      style = 'bg-[#ECFDF5] border-[#10B981] text-[#047857] cursor-default';
                    } else if (selected && !right) {
                      style = 'bg-[#FEF2F2] border-[#DC2626] text-[#B91C1C] cursor-pointer';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => handleChoose(item, optIdx)}
                        className={`p-3.5 rounded-lg border text-left transition-colors flex items-center justify-between gap-2 min-h-[50px] ${style}`}
                      >
                        <span className="font-jp text-sm sm:text-base font-medium">{opt}</span>
                        {isSolved && right && <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />}
                        {selected && !right && <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>

                {(isSolved || isWrongAttempt) && (
                  <div
                    className={`p-3.5 rounded-lg border text-xs leading-relaxed ${
                      isSolved
                        ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                        : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                    }`}
                  >
                    <p className="font-semibold mb-0.5">
                      {isSolved ? 'Benar!' : 'Belum tepat — silakan coba pilihan lain.'}
                    </p>
                    {isSolved && <p>{item.explanation}</p>}
                  </div>
                )}
              </div>
            );
          }

          // Interactive Word-Block Ordering (Renshuu B)
          const selectedIndices = orderMap[item.id] ?? [];
          const checkStatus = orderCheckedMap[item.id] ?? null;
          const isSolved = Boolean(solvedMap[item.id]);

          return (
            <div
              key={item.id}
              className="bg-white border border-[#E2E6EC] rounded-xl p-5 sm:p-6 space-y-4"
            >
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#2563EB]">{item.label}</p>
                <h3 className="font-display text-base font-bold text-[#0F172A] leading-snug">
                  {item.prompt}
                </h3>
                <p className="text-xs text-[#475569]">Arti target: “{item.meaningHint}”</p>
              </div>

              {/* Built Sentence Drop Zone */}
              <div className="min-h-[60px] p-3 bg-[#F8FAFC] border border-dashed border-[#CBD5E1] rounded-lg flex flex-wrap items-center gap-2">
                {selectedIndices.length === 0 ? (
                  <span className="text-xs text-[#94A3B8]">
                    Klik blok kata di bawah sesuai urutan kalimat Jepang...
                  </span>
                ) : (
                  selectedIndices.map((tokIdx, pos) => (
                    <button
                      key={`${tokIdx}-${pos}`}
                      type="button"
                      disabled={isSolved}
                      onClick={() => handleRemoveToken(item, pos)}
                      className="px-3 py-1.5 bg-[#EFF6FF] border border-[#93C5FD] text-[#1E3A8A] rounded-lg font-jp text-sm font-semibold hover:bg-[#DBEAFE] disabled:opacity-90 cursor-pointer min-h-[36px]"
                    >
                      {item.tokens[tokIdx]}
                    </button>
                  ))
                )}
              </div>

              {/* Available Token Bank */}
              <div className="flex flex-wrap gap-2">
                {item.tokens.map((tok, tokIdx) => {
                  const used = selectedIndices.includes(tokIdx);
                  return (
                    <button
                      key={tokIdx}
                      type="button"
                      disabled={used || isSolved}
                      onClick={() => handleAddToken(item, tokIdx)}
                      className={`px-3.5 py-2 rounded-lg border font-jp text-sm font-medium transition-colors min-h-[40px] ${
                        used
                          ? 'bg-[#F1F5F9] border-[#E2E8F0] text-[#CBD5E1] cursor-default'
                          : 'bg-white border-[#CBD5E1] text-[#0F172A] hover:border-[#2563EB] hover:text-[#2563EB] cursor-pointer'
                      }`}
                    >
                      {tok}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {!isSolved && (
                  <>
                    <button
                      type="button"
                      disabled={selectedIndices.length !== item.tokens.length}
                      onClick={() => handleCheckOrder(item)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#CBD5E1] disabled:cursor-not-allowed rounded-lg cursor-pointer min-h-[38px]"
                    >
                      <span>Periksa Urutan</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResetOrder(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#475569] bg-white border border-[#E2E6EC] hover:bg-[#F7F8FA] rounded-lg cursor-pointer min-h-[38px]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Ulang</span>
                    </button>
                  </>
                )}
              </div>

              {(isSolved || checkStatus === 'wrong') && (
                <div
                  className={`p-3.5 rounded-lg border text-xs leading-relaxed ${
                    isSolved
                      ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                      : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                  }`}
                >
                  {isSolved ? (
                    <>
                      <p className="font-semibold mb-0.5">
                        Urutan tepat! {item.correctOrder.join(' ')} ({item.romajiAnswer})
                      </p>
                      <p>{item.explanation}</p>
                    </>
                  ) : (
                    <p className="font-semibold">
                      Urutan belum tepat. Klik blok kata untuk menghapus dan susun kembali.
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer Progression */}
      <div className="pt-4 border-t border-[#E2E6EC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-xs text-[#64748B]">
          {allDone
            ? 'Seluruh latihan A, B, dan C selesai. Sekarang Anda bisa lanjut ke Evaluasi Akhir Bab.'
            : `Selesaikan ${items.length - solvedCount} soal latihan lagi untuk membuka Evaluasi Akhir Bab.`}
        </p>

        {activeTier !== 'C' ? (
          <button
            type="button"
            onClick={handleNextTierOrFinish}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer min-h-[44px] whitespace-nowrap shrink-0"
          >
            <span>Lanjut ke Latihan {activeTier === 'A' ? 'B' : 'C'}</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            disabled={!allDone}
            onClick={onComplete}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#CBD5E1] disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer min-h-[44px] whitespace-nowrap shrink-0"
          >
            <span>Lanjut ke Evaluasi Akhir Bab</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
