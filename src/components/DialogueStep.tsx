import { useState } from 'react';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Volume2 } from 'lucide-react';
import type { Lesson, LessonDialogue } from '../types/curriculum';
import { speakJapanese } from '../utils/audio';
import { AudioButton } from './AudioButton';

interface DialogueStepProps {
  lesson: Lesson;
  completed: boolean;
  onComplete: () => void;
  onAudioError: (msg: string) => void;
}

export function DialogueStep({
  lesson,
  completed,
  onComplete,
  onAudioError,
}: DialogueStepProps) {
  const dialogues = lesson.textbook?.dialogues ?? [];
  const [hideReading, setHideReading] = useState(false);
  const [hideMeaning, setHideMeaning] = useState(false);

  const handlePlayAll = (dlg: LessonDialogue) => {
    const joined = dlg.lines.map((l) => l.audioText).join(' ');
    speakJapanese(joined, { rate: 0.92, onError: onAudioError });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0F172A]">
            Langkah 3 · Contoh Dialog Sehari-hari
          </h2>
          <p className="text-sm text-[#475569] mt-0.5">
            Dengarkan pengucapan alami bahasa Jepang pada setiap dialog, lalu uji pemahaman dengan menyembunyikan Romaji atau terjemahan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setHideReading((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
              hideReading
                ? 'bg-[#2563EB] text-white border-[#2563EB]'
                : 'bg-white text-[#0F172A] border-[#E2E6EC] hover:bg-[#F7F8FA]'
            }`}
          >
            {hideReading ? <Eye className="w-3.5 h-3.5" aria-hidden="true" /> : <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>{hideReading ? 'Tampilkan Romaji' : 'Sembunyikan Romaji'}</span>
          </button>

          <button
            type="button"
            onClick={() => setHideMeaning((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
              hideMeaning
                ? 'bg-[#0F172A] text-white border-[#0F172A]'
                : 'bg-white text-[#0F172A] border-[#E2E6EC] hover:bg-[#F7F8FA]'
            }`}
          >
            {hideMeaning ? <Eye className="w-3.5 h-3.5" aria-hidden="true" /> : <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>{hideMeaning ? 'Tampilkan Arti' : 'Sembunyikan Arti'}</span>
          </button>
        </div>
      </div>

      {completed && (
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#047857]">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Contoh dialog selesai dibaca</span>
        </div>
      )}

      <div className="space-y-4">
        {dialogues.map((dlg) => (
          <article
            key={dlg.id}
            className="bg-white border border-[#E2E6EC] rounded-xl overflow-hidden"
          >
            <div className="px-5 py-4 bg-[#F8FAFC] border-b border-[#E2E6EC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-bold text-[#0F172A]">{dlg.title}</h3>
                <p className="text-xs text-[#475569] mt-0.5">{dlg.situation}</p>
              </div>
              <button
                type="button"
                onClick={() => handlePlayAll(dlg)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1E40AF] bg-white border border-[#BFDBFE] hover:bg-[#EFF6FF] rounded-lg transition-colors self-start sm:self-center whitespace-nowrap shrink-0 cursor-pointer min-h-[34px]"
              >
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Putar Dialog</span>
              </button>
            </div>

            <div className="divide-y divide-[#E2E6EC]">
              {dlg.lines.map((line, idx) => (
                <div
                  key={idx}
                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs font-semibold text-[#2563EB]">{line.speaker}</p>
                    <p className="font-jp text-lg font-semibold text-[#0F172A] leading-relaxed">
                      {line.ja}
                    </p>
                    {!hideReading && (
                      <div className="space-y-0.5">
                        {line.reading !== line.ja && (
                          <p className="font-jp text-xs text-[#1E40AF]">{line.reading}</p>
                        )}
                        <p className="text-xs text-[#475569]">{line.romaji}</p>
                      </div>
                    )}
                    {!hideMeaning ? (
                      <p className="text-sm text-[#334155] pt-0.5">{line.meaning}</p>
                    ) : (
                      <p className="text-xs text-[#94A3B8] italic pt-0.5">Arti disembunyikan</p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <AudioButton
                      text={line.audioText}
                      label="Putar"
                      size="sm"
                      onError={onAudioError}
                    />
                    <AudioButton
                      text={line.audioText}
                      label="Lambat"
                      slow
                      size="sm"
                      variant="subtle"
                      onError={onAudioError}
                    />
                  </div>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>

      <div className="pt-4 border-t border-[#E2E6EC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-xs text-[#64748B]">
          Setelah memahami alur percakapan, lanjutkan ke Langkah 4 untuk latihan pemahaman bertahap (A → B → C).
        </p>
        <button
          type="button"
          onClick={onComplete}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer min-h-[44px] whitespace-nowrap shrink-0"
        >
          <span>{completed ? 'Lanjut ke Latihan' : 'Saya Paham, Lanjutkan'}</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
