import { ArrowRight, CheckCircle2, Volume2 } from 'lucide-react';
import type { CoreItem, Lesson } from '../types/curriculum';
import { speakJapanese } from '../utils/audio';
import { formatKanjiReading, KANJI_GUIDE_BANNER, KANJI_TIPS } from '../utils/kanjiDisplay';
import { AudioButton } from './AudioButton';

interface CoreStepProps {
  lesson: Lesson;
  completed: boolean;
  onComplete: () => void;
  onAudioError: (msg: string) => void;
  stepTitle?: string;
  stepSubtitle?: string;
  nextStepNote?: string;
  ctaLabelCompleted?: string;
  ctaLabelPending?: string;
}

export function CoreStep({
  lesson,
  completed,
  onComplete,
  onAudioError,
  stepTitle = 'Langkah 1 · Materi Inti',
  stepSubtitle = 'Pelajari setiap materi di bawah dan tekan tombol audio untuk mendengar pelafalan bahasa Jepang asli.',
  nextStepNote,
  ctaLabelCompleted = 'Lanjut ke Langkah 2',
  ctaLabelPending = 'Saya Paham, Lanjutkan',
}: CoreStepProps) {
  const specialRules = lesson.textbook?.specialReadingRules ?? [];
  const particleConfusions = lesson.textbook?.particleConfusions ?? [];
  const hasKanjiItems = lesson.core_items.some((i) => i.type === 'kanji');
  const renderItem = (item: CoreItem) => {
    if (item.type === 'kana') {
      return (
        <div
          key={item.id}
          className="bg-white border border-[#E2E6EC] rounded-xl p-5 flex flex-col justify-between gap-4"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-baseline gap-4">
              <span className="font-jp text-5xl font-bold text-[#0F172A] leading-none">{item.character}</span>
              <span className="font-display text-xl font-semibold text-[#1E3A8A]">{item.reading}</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <AudioButton text={item.audioText} label="Putar" size="sm" onError={onAudioError} />
              <AudioButton text={item.audioText} label="Lambat" slow size="sm" variant="subtle" onError={onAudioError} />
            </div>
          </div>
          {item.note && <p className="text-sm text-[#475569] leading-relaxed">{item.note}</p>}
        </div>
      );
    }

    if (item.type === 'kana_group') {
      return (
        <div
          key={item.id}
          className="bg-white border border-[#E2E6EC] rounded-xl p-5 space-y-4 md:col-span-2"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#0F172A] flex items-center gap-2">
                <span className="font-jp">{item.character}</span>
                <span className="text-[#64748B] font-normal text-sm">· {item.reading}</span>
              </h3>
              {item.note && <p className="mt-1 text-sm text-[#475569] leading-relaxed">{item.note}</p>}
            </div>
            <AudioButton
              text={item.audioText}
              label="Dengar 1 Baris"
              size="sm"
              onError={onAudioError}
              className="self-start sm:self-center"
            />
          </div>

          {item.subItems && (
            <div className="grid grid-cols-5 gap-2 sm:gap-3">
              {item.subItems.map((sub) => (
                <button
                  key={sub.character}
                  type="button"
                  onClick={() => speakJapanese(sub.audioText, { rate: 0.92, onError: onAudioError })}
                  aria-label={`Putar bunyi ${sub.character} (${sub.romaji})`}
                  className="group bg-[#F7F8FA] hover:bg-[#1E3A8A]/8 border border-[#E2E6EC] hover:border-[#1E3A8A]/40 rounded-lg p-3 flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer min-h-[82px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40"
                >
                  <span className="font-jp text-2xl sm:text-3xl font-bold text-[#0F172A]">{sub.character}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#475569] group-hover:text-[#1E3A8A]">
                    <span>{sub.romaji}</span>
                    <Volume2 className="w-3 h-3 opacity-60 group-hover:opacity-100" aria-hidden="true" />
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (item.type === 'kanji') {
      const tip = KANJI_TIPS[item.character];
      return (
        <div
          key={item.id}
          className="bg-white border border-[#E2E6EC] rounded-xl p-5 flex flex-col justify-between gap-3.5"
        >
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-16 h-16 rounded-lg bg-[#F7F8FA] border border-[#E2E6EC] flex items-center justify-center shrink-0">
                  <span className="font-jp text-4xl font-bold text-[#0F172A]">{item.character}</span>
                </div>
                <div className="min-w-0 space-y-0.5">
                  <h3 className="font-display text-base font-bold text-[#0F172A]">{item.meaning}</h3>
                  <p className="text-xs text-[#475569] leading-snug">
                    On: <span className="font-medium text-[#0F172A]">{formatKanjiReading(item.onyomi)}</span>
                  </p>
                  <p className="text-xs text-[#475569] leading-snug">
                    Kun: <span className="font-medium text-[#0F172A]">{formatKanjiReading(item.kunyomi)}</span>
                  </p>
                </div>
              </div>
              <AudioButton text={item.audioText} size="sm" onError={onAudioError} />
            </div>

            {tip && (
              <p className="text-xs text-[#334155] leading-relaxed bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2">
                {tip}
              </p>
            )}
          </div>

          {item.examples && item.examples.length > 0 ? (
            <div className="pt-3 border-t border-[#E2E6EC] space-y-2">
              {item.examples.map((ex, idx) => (
                <div key={idx} className="flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0 leading-relaxed">
                    <span className="font-jp text-sm font-semibold text-[#0F172A] mr-1.5">
                      {ex.ja}
                    </span>
                    <span className="font-jp text-[#1E3A8A]">{ex.reading}</span>
                    <span className="text-[#64748B]"> ({ex.romaji})</span>
                    {ex.readingType && (
                      <span
                        className={`ml-1.5 text-[11px] font-bold ${
                          ex.readingType === 'Kun' ? 'text-[#047857]' : 'text-[#B45309]'
                        }`}
                      >
                        [{ex.readingType}]
                      </span>
                    )}
                    <span className="text-[#475569]"> - {ex.meaning}</span>
                  </div>
                  <AudioButton text={ex.audioText} size="sm" onError={onAudioError} />
                </div>
              ))}
            </div>
          ) : (
            item.exampleJa && (
              <div className="pt-3 border-t border-[#E2E6EC] flex items-center justify-between gap-3">
                <div className="text-xs">
                  <span className="font-jp text-sm font-semibold text-[#0F172A] mr-2">{item.exampleJa}</span>
                  <span className="font-jp text-[#1E3A8A]">{item.exampleReading}</span>
                  <span className="text-[#64748B]"> ({item.exampleRomaji})</span>
                  <p className="text-[#475569] mt-0.5">{item.exampleMeaning}</p>
                </div>
              </div>
            )
          )}
        </div>
      );
    }

    // Grammar rule card (concise <= 3 sentences)
    return (
      <div
        key={item.id}
        className="bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-4 md:col-span-2"
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#1E3A8A]">{item.pattern || item.character}</p>
            <h3 className="font-display text-lg font-bold text-[#0F172A]">{item.meaning}</h3>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <AudioButton text={item.audioText} label="Putar Contoh" size="sm" onError={onAudioError} />
            <AudioButton text={item.audioText} label="Lambat" slow size="sm" variant="subtle" onError={onAudioError} />
          </div>
        </div>

        {item.note && <p className="text-sm text-[#475569] leading-relaxed max-w-3xl">{item.note}</p>}

        {item.exampleJa && (
          <div className="bg-[#F7F8FA] border border-[#E2E6EC] rounded-lg p-4 space-y-1">
            <p className="font-jp text-lg font-medium text-[#0F172A]">{item.exampleJa}</p>
            {item.exampleRomaji && <p className="text-xs text-[#1E3A8A]">{item.exampleRomaji}</p>}
            {item.exampleMeaning && <p className="text-sm text-[#475569]">{item.exampleMeaning}</p>}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0F172A]">{stepTitle}</h2>
          <p className="text-sm text-[#475569] mt-0.5">{stepSubtitle}</p>
        </div>
        {completed && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#047857] whitespace-nowrap shrink-0">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Materi selesai</span>
          </span>
        )}
      </div>

      {/* Special Reading Rules (Tahap 1 Aksara: は→wa, へ→e, を→o, chōon, vokal mati) */}
      {specialRules.length > 0 && (
        <section className="bg-[#FFFBEB] border border-[#FCD34D] rounded-xl p-5 space-y-4">
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-[#B45309]">Catatan Cara Membaca Aksara & Partikel</p>
            <h3 className="font-display text-base font-bold text-[#0F172A]">
              Hal Penting Saat Membaca Aksara & Partikel
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {specialRules.map((rule) => (
              <div
                key={rule.id}
                className="bg-white border border-[#FDE68A] rounded-lg p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-jp text-base font-bold text-[#B45309]">{rule.symbol}</p>
                    <p className="text-xs font-semibold text-[#0F172A] mt-0.5">{rule.title}</p>
                  </div>
                  <AudioButton text={rule.audioText} size="sm" onError={onAudioError} />
                </div>
                <p className="text-xs text-[#475569] leading-relaxed">{rule.explanation}</p>
                <div className="pt-2 border-t border-[#FEF3C7] text-xs">
                  <span className="font-jp font-semibold text-[#0F172A] mr-2">{rule.exampleJa}</span>
                  <span className="text-[#1E3A8A]">{rule.exampleRomaji}</span>
                  <p className="text-[#64748B] mt-0.5">{rule.exampleMeaning}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {hasKanjiItems && (
        <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-4 text-xs sm:text-sm text-[#1E3A8A] leading-relaxed">
          {KANJI_GUIDE_BANNER}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {lesson.core_items.map(renderItem)}
      </div>

      {/* Particle / Pattern Confusion Notes (Bunkei Step) */}
      {particleConfusions.length > 0 && (
        <section className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-5 space-y-4">
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-[#1E40AF]">Perbandingan Penting</p>
            <h3 className="font-display text-base font-bold text-[#0F172A]">
              Perbedaan Partikel & Pola Kalimat yang Perlu Dipahami
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {particleConfusions.map((note) => (
              <div
                key={note.pair}
                className="bg-white border border-[#DBEAFE] rounded-lg p-4 space-y-3"
              >
                <div className="space-y-1">
                  <h4 className="font-jp text-sm font-bold text-[#1E3A8A]">{note.pair}</h4>
                  <p className="text-xs text-[#475569] leading-relaxed">{note.difference}</p>
                </div>
                <div className="space-y-2 pt-2 border-t border-[#EFF6FF] text-xs">
                  <div>
                    <p className="font-jp font-semibold text-[#0F172A]">{note.exampleA.ja}</p>
                    <p className="text-[#64748B]">
                      {note.exampleA.romaji} · {note.exampleA.meaning}
                    </p>
                  </div>
                  <div>
                    <p className="font-jp font-semibold text-[#0F172A]">{note.exampleB.ja}</p>
                    <p className="text-[#64748B]">
                      {note.exampleB.romaji} · {note.exampleB.meaning}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="pt-4 border-t border-[#E2E6EC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-xs text-[#64748B]">
          {nextStepNote ??
            `Setelah siap, lanjutkan ke Langkah 2 untuk mempelajari ${lesson.mandatory_vocab.length} kosakata pada pelajaran ini.`}
        </p>
        <button
          type="button"
          onClick={onComplete}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-lg transition-colors cursor-pointer min-h-[44px] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40"
        >
          <span>{completed ? ctaLabelCompleted : ctaLabelPending}</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
