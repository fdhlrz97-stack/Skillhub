import { useRef, useState } from 'react';
import { CheckCircle2, Download, RotateCcw, Upload, XCircle } from 'lucide-react';
import type { CurriculumData, UserProgress } from '../types/curriculum';
import {
  exportProgressToJson,
  flattenLessons,
  getEffectiveStreakDays,
  getLessonProgress,
  validateAndNormalizeProgress,
} from '../utils/storage';

interface ProgressViewProps {
  curriculum: CurriculumData;
  progress: UserProgress;
  onImportProgress: (imported: UserProgress) => void;
  onResetProgress: () => void;
}

export function ProgressView({
  curriculum,
  progress,
  onImportProgress,
  onResetProgress,
}: ProgressViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const flat = flattenLessons(curriculum);
  const readyLessons = flat.filter((f) => f.lesson.isReady);
  const passedCount = readyLessons.filter((f) => getLessonProgress(progress, f.lesson.id).passed).length;
  const totalVocab = readyLessons.reduce((acc, f) => acc + f.lesson.mandatory_vocab.length, 0);
  const memorizedVocab = readyLessons.reduce((acc, f) => {
    const lp = getLessonProgress(progress, f.lesson.id);
    const ids = new Set(f.lesson.mandatory_vocab.map((v) => v.id));
    return acc + lp.memorizedVocabIds.filter((id) => ids.has(id)).length;
  }, 0);

  const handleExport = () => {
    exportProgressToJson(progress);
    setFeedback({ type: 'ok', text: 'Berkas backup JSON progres Anda telah diunduh.' });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      const validated = validateAndNormalizeProgress(parsed);
      onImportProgress(validated);
      setFeedback({ type: 'ok', text: `Progres dari "${file.name}" berhasil dipulihkan.` });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal membaca berkas JSON backup.',
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const effectiveStreak = progress.lastActiveDate ? progress.streakDays : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="space-y-1">
        <p className="text-xs font-semibold text-[#2563EB]">MySkillHub · Pengaturan</p>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
          Pengaturan & Backup Data
        </h1>
        <p className="text-sm text-[#475569]">
          Seluruh progres belajar, Streak Harian, Total XP, {totalVocab} kosakata, dan riwayat Simulasi Ujian N5 tersimpan otomatis di browser Anda.
        </p>
      </div>

      {/* Gamification & Progress KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-1">
          <p className="text-xs text-[#64748B]">Streak Harian</p>
          <p className="font-display text-2xl font-extrabold text-[#B45309] tabular-nums">
            {effectiveStreak} <span className="text-xs font-medium text-[#64748B]">hari</span>
          </p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-1">
          <p className="text-xs text-[#64748B]">Total XP</p>
          <p className="font-display text-2xl font-extrabold text-[#1E40AF] tabular-nums">
            {(progress.xp || 0).toLocaleString('id-ID')}
          </p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-1">
          <p className="text-xs text-[#64748B]">Pelajaran Selesai</p>
          <p className="font-display text-2xl font-extrabold text-[#047857] tabular-nums">
            {passedCount}<span className="text-xs font-medium text-[#64748B]"> / {readyLessons.length}</span>
          </p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-1">
          <p className="text-xs text-[#64748B]">Simulasi Ujian N5</p>
          <p className="font-display text-2xl font-extrabold text-[#0F172A] tabular-nums">
            {progress.mockExamHistory?.length ?? 0} <span className="text-xs font-medium text-[#64748B]">kali</span>
          </p>
        </div>
      </div>

      {/* Stage Breakdown Table */}
      <div className="bg-white border border-[#E2E6EC] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E6EC] flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#0F172A]">Rincian Kemajuan Pelajaran</h2>
          <span className="text-xs text-[#64748B] tabular-nums">
            {passedCount}/{readyLessons.length} selesai · {memorizedVocab}/{totalVocab} kosakata hafal
          </span>
        </div>
        <div className="divide-y divide-[#E2E6EC]">
          {readyLessons.map(({ lesson, stage }) => {
            const lp = getLessonProgress(progress, lesson.id);
            const vocabIds = new Set(lesson.mandatory_vocab.map((v) => v.id));
            const mem = lp.memorizedVocabIds.filter((id) => vocabIds.has(id)).length;
            return (
              <div key={lesson.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[#0F172A]">
                    Pelajaran {lesson.code} · {lesson.title}
                  </p>
                  <p className="text-xs text-[#64748B]">Tahap {stage.stageNumber}: {stage.title}</p>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums">
                  <span className="text-[#475569]">Hafal: {mem}/{lesson.mandatory_vocab.length}</span>
                  <span className="text-[#475569]">
                    Skor terbaik: {lp.bestQuizScore !== null ? `${lp.bestQuizScore}%` : '—'}
                  </span>
                  <span className={`font-medium ${lp.passed ? 'text-[#047857]' : 'text-[#64748B]'}`}>
                    {lp.passed ? 'Lulus' : 'Belum lulus'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Export / Import Controls */}
      <div className="bg-white border border-[#E2E6EC] rounded-xl p-6 space-y-5">
        <div>
          <h2 className="font-display text-base font-bold text-[#0F172A]">Ekspor & Impor Progres (JSON)</h2>
          <p className="text-sm text-[#475569] mt-1">
            Simpan cadangan progres kelulusan, Bank Kosakata, dan daftar Materi Lemah ke file JSON, atau pulihkan dari cadangan sebelumnya.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-lg transition-colors cursor-pointer min-h-[44px]"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Export Progres (JSON)</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#0F172A] bg-white hover:bg-[#F7F8FA] border border-[#E2E6EC] rounded-lg transition-colors cursor-pointer min-h-[44px]"
          >
            <Upload className="w-4 h-4" aria-hidden="true" />
            <span>Import Progres (JSON)</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {feedback && (
          <div
            className={`p-3.5 rounded-lg border flex items-center gap-2 text-xs font-medium ${
              feedback.type === 'ok'
                ? 'bg-[#047857]/8 border-[#047857]/30 text-[#047857]'
                : 'bg-[#B91C1C]/8 border-[#B91C1C]/30 text-[#B91C1C]'
            }`}
          >
            {feedback.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}
      </div>

      {/* Safe Inline Reset */}
      <div className="bg-white border border-[#E2E6EC] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-bold text-[#0F172A]">Atur Ulang Seluruh Progres</h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Menghapus seluruh status lulus, hafalan kosakata, dan catatan soal salah di perangkat ini.
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#B91C1C] bg-white border border-[#B91C1C]/35 hover:bg-[#B91C1C]/6 rounded-lg cursor-pointer min-h-[40px] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Progres</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
                setFeedback({ type: 'ok', text: 'Seluruh progres telah diatur ulang ke awal.' });
              }}
              className="px-4 py-2 text-xs font-medium text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-lg cursor-pointer min-h-[40px] whitespace-nowrap"
            >
              Konfirmasi Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3 py-2 text-xs font-medium text-[#475569] border border-[#E2E6EC] rounded-lg cursor-pointer min-h-[40px]"
            >
              Batal
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
