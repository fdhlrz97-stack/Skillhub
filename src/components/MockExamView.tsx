import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Headphones,
  Play,
  RotateCcw,
  Trash2,
  TrendingUp,
  Volume2,
  XCircle,
} from 'lucide-react';
import type {
  MockExamHistoryRecord,
  MockExamQuestion,
  MockExamSessionId,
  WeakQuestionRecord,
} from '../types/curriculum';
import {
  CHOUKAI_MAX_REPLAYS,
  MOCK_EXAM_PASS_SECTION,
  MOCK_EXAM_PASS_TOTAL,
  MOCK_EXAM_PASSAGES,
  MOCK_EXAM_QUESTIONS,
  MOCK_EXAM_SESSIONS,
  getQuestionsBySession,
} from '../data/mockExamData';
import { isSpeechSupported, speakJapanese, stopSpeaking } from '../utils/audio';
import { AudioButton } from './AudioButton';

type ExamPhase = 'intro' | 'session' | 'transition' | 'result';
type ReviewFilter = 'all' | 'wrong' | MockExamSessionId;

interface MockExamViewProps {
  history: MockExamHistoryRecord[];
  onCompleteExam: (record: MockExamHistoryRecord, wrongItems: WeakQuestionRecord[]) => void;
  onClearHistory: () => void;
  onOpenWeakItems: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  if (mins === 0) return `${secs} dtk`;
  return `${mins} mnt ${secs} dtk`;
}

function formatDateId(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function MockExamView({
  history,
  onCompleteExam,
  onClearHistory,
  onOpenWeakItems,
}: MockExamViewProps) {
  const [phase, setPhase] = useState<ExamPhase>('intro');
  const [sessionIdx, setSessionIdx] = useState<number>(0);
  const [questionIdx, setQuestionIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [playsUsed, setPlaysUsed] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(MOCK_EXAM_SESSIONS[0].durationMinutes * 60);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [confirmFinish, setConfirmFinish] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);

  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');
  const [latestResult, setLatestResult] = useState<MockExamHistoryRecord | null>(null);
  const [latestAnswers, setLatestAnswers] = useState<Record<string, number>>({});

  const examStartRef = useRef<number>(0);
  const finishedCurrentRef = useRef<boolean>(false);

  const currentSession = MOCK_EXAM_SESSIONS[sessionIdx];
  const sessionQuestions = useMemo(
    () => getQuestionsBySession(currentSession.id),
    [currentSession.id]
  );
  const currentQuestion: MockExamQuestion | undefined = sessionQuestions[questionIdx];

  // Stop speech when leaving view or changing session/question
  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  // Finalize & grade all 3 sessions
  const finalizeExam = (finalAnswers: Record<string, number>) => {
    stopSpeaking();
    setSpeakingId(null);

    const calcSession = (sessionId: MockExamSessionId) => {
      const qs = getQuestionsBySession(sessionId);
      const correct = qs.filter((q) => finalAnswers[q.id] === q.correctIndex).length;
      const scaled = Math.round((correct / qs.length) * 60);
      return { correct, total: qs.length, scaled };
    };

    const s1 = calcSession('mojiGoi');
    const s2 = calcSession('bunpouDokkai');
    const s3 = calcSession('choukai');
    const totalScore = s1.scaled + s2.scaled + s3.scaled;
    const passed =
      totalScore >= MOCK_EXAM_PASS_TOTAL &&
      s1.scaled >= MOCK_EXAM_PASS_SECTION &&
      s2.scaled >= MOCK_EXAM_PASS_SECTION &&
      s3.scaled >= MOCK_EXAM_PASS_SECTION;

    const nowIso = new Date().toISOString();
    const wrongItems: WeakQuestionRecord[] = MOCK_EXAM_QUESTIONS.filter(
      (q) => finalAnswers[q.id] !== q.correctIndex
    ).map((q) => {
      const meta = MOCK_EXAM_SESSIONS.find((s) => s.id === q.sessionId)!;
      const passage = q.passageId ? MOCK_EXAM_PASSAGES[q.passageId] : undefined;
      return {
        questionId: q.id,
        lessonId: `mock-${q.sessionId}`,
        lessonCode: `N5-S${meta.number}`,
        lessonTitle: `Simulasi N5 (${meta.title})`,
        missCount: 1,
        lastMissedAt: nowIso,
        prompt: q.prompt,
        japaneseStimulus: q.japaneseStimulus ?? q.sentenceFrame ?? (passage ? passage.title : undefined),
        audioText: q.audioScript,
        topic: q.sectionLabel,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
      };
    });

    const elapsedSeconds = Math.max(1, Math.round((Date.now() - examStartRef.current) / 1000));
    const record: MockExamHistoryRecord = {
      id: `mock-${Date.now()}`,
      takenAt: nowIso,
      scores: {
        mojiGoi: s1.scaled,
        bunpouDokkai: s2.scaled,
        choukai: s3.scaled,
        total: totalScore,
      },
      correctCounts: {
        mojiGoi: s1.correct,
        bunpouDokkai: s2.correct,
        choukai: s3.correct,
      },
      passed,
      wrongCount: wrongItems.length,
      elapsedSeconds,
    };

    setLatestResult(record);
    setLatestAnswers(finalAnswers);
    setReviewFilter(wrongItems.length > 0 ? 'wrong' : 'all');
    setPhase('result');
    onCompleteExam(record, wrongItems);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const completeCurrentSession = (expired: boolean) => {
    if (finishedCurrentRef.current) return;
    finishedCurrentRef.current = true;
    stopSpeaking();
    setSpeakingId(null);
    setConfirmFinish(false);
    setConfirmExit(false);
    setSessionExpired(expired);

    if (sessionIdx < MOCK_EXAM_SESSIONS.length - 1) {
      setPhase('transition');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      finalizeExam(answers);
    }
  };

  // Countdown timer active only during 'session' phase
  useEffect(() => {
    if (phase !== 'session') return;
    finishedCurrentRef.current = false;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          completeCurrentSession(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, sessionIdx]);

  const startExam = () => {
    stopSpeaking();
    examStartRef.current = Date.now();
    finishedCurrentRef.current = false;
    setAnswers({});
    setPlaysUsed({});
    setSessionIdx(0);
    setQuestionIdx(0);
    setSecondsLeft(MOCK_EXAM_SESSIONS[0].durationMinutes * 60);
    setSessionExpired(false);
    setConfirmFinish(false);
    setConfirmExit(false);
    setAudioError(null);
    setPhase('session');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startNextSession = () => {
    const nextIdx = sessionIdx + 1;
    finishedCurrentRef.current = false;
    setSessionIdx(nextIdx);
    setQuestionIdx(0);
    setSecondsLeft(MOCK_EXAM_SESSIONS[nextIdx].durationMinutes * 60);
    setSessionExpired(false);
    setConfirmFinish(false);
    setConfirmExit(false);
    setAudioError(null);
    setPhase('session');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlayChoukai = (q: MockExamQuestion) => {
    if (!q.audioScript) return;
    const used = playsUsed[q.id] ?? 0;
    if (used >= CHOUKAI_MAX_REPLAYS) return;

    setAudioError(null);
    setPlaysUsed((prev) => ({ ...prev, [q.id]: (prev[q.id] ?? 0) + 1 }));
    speakJapanese(q.audioScript, {
      rate: 0.88,
      onStart: () => setSpeakingId(q.id),
      onEnd: () => setSpeakingId(null),
      onError: (msg) => {
        setSpeakingId(null);
        setAudioError(msg);
      },
    });
  };

  const speechReady = isSpeechSupported();

  // Stats for history dashboard
  const sortedHistoryDesc = useMemo(
    () => [...history].sort((a, b) => b.takenAt.localeCompare(a.takenAt)),
    [history]
  );
  const chartHistoryAsc = useMemo(
    () => [...history].sort((a, b) => a.takenAt.localeCompare(b.takenAt)).slice(-10),
    [history]
  );
  const bestScore = useMemo(
    () => (history.length ? Math.max(...history.map((h) => h.scores.total)) : null),
    [history]
  );
  const passCount = useMemo(() => history.filter((h) => h.passed).length, [history]);

  // =========================================================
  // PHASE: INTRO & SCORE HISTORY
  // =========================================================
  if (phase === 'intro') {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#1E3A8A]">
            Standar Resmi JLPT N5 · Skala 0–180
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#0F172A]">
            Simulasi Ujian N5
          </h1>
          <p className="text-sm text-[#475569] max-w-2xl leading-relaxed">
            Latihan ujian penuh 3 sesi berurutan dengan timer hitung mundur. Untuk lulus, total skor minimal{' '}
            <strong className="text-[#0F172A]">80/180</strong> dan setiap sesi perlu mencapai nilai minimal{' '}
            <strong className="text-[#0F172A]">19/60</strong>.
          </p>
        </div>

        {/* 3 Session Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {MOCK_EXAM_SESSIONS.map((s) => (
            <div key={s.id} className="bg-white border border-[#E2E6EC] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#1E3A8A] tabular-nums">
                  Sesi {s.number}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-[#64748B] tabular-nums">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  {s.durationMinutes} mnt
                </span>
              </div>
              <div className="space-y-1">
                <h2 className="font-display text-base font-bold text-[#0F172A]">{s.title}</h2>
                <p className="text-xs text-[#475569] leading-relaxed">{s.subtitle}</p>
              </div>
              <div className="pt-2 border-t border-[#E2E6EC] flex items-center justify-between text-xs text-[#64748B] tabular-nums">
                <span>{s.questionCount} soal</span>
                <span>Lulus sesi ≥ {s.passThreshold}/60</span>
              </div>
            </div>
          ))}
        </div>

        {!speechReady && (
          <div className="bg-[#B91C1C]/6 border border-[#B91C1C]/25 rounded-xl p-4 flex items-start gap-3 text-xs text-[#B91C1C]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              Browser ini belum mendukung Web Speech API (suara ja-JP) untuk Sesi 3 Choukai. Disarankan memakai Chrome, Edge, atau Safari agar audio soal dapat diputar.
            </p>
          </div>
        )}

        {/* Start Action Card */}
        <div className="bg-white border border-[#E2E6EC] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-[#0F172A]">Siap mengerjakan 40 soal?</h2>
            <p className="text-xs text-[#475569]">
              Total waktu 80 menit (20 + 35 + 25 menit). Soal yang salah otomatis disimpan ke daftar Ulangi Materi Lemah.
            </p>
          </div>
          <button
            type="button"
            onClick={startExam}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[46px]"
          >
            <Play className="w-4 h-4" aria-hidden="true" />
            <span>Mulai Simulasi Ujian</span>
          </button>
        </div>

        {/* History Dashboard */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#1E3A8A]" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[#0F172A]">Riwayat Skor Simulasi</h2>
            </div>
            {history.length > 0 && (
              <div className="text-xs">
                {!confirmClearHistory ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClearHistory(true)}
                    className="inline-flex items-center gap-1.5 text-[#64748B] hover:text-[#B91C1C] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Hapus riwayat</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-[#B91C1C] font-medium">Yakin hapus?</span>
                    <button
                      type="button"
                      onClick={() => {
                        onClearHistory();
                        setConfirmClearHistory(false);
                      }}
                      className="px-2.5 py-1 text-white bg-[#B91C1C] rounded-md cursor-pointer"
                    >
                      Ya
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearHistory(false)}
                      className="px-2.5 py-1 border border-[#E2E6EC] rounded-md text-[#475569] cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {history.length === 0 ? (
            <div className="bg-white border border-[#E2E6EC] rounded-xl p-8 text-center space-y-1.5">
              <p className="text-sm font-semibold text-[#0F172A]">Belum ada riwayat simulasi</p>
              <p className="text-xs text-[#64748B]">
                Selesaikan satu paket simulasi untuk mulai memantau grafik kenaikan skor JLPT N5 Anda.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Summary KPIs */}
              <div className="grid grid-cols-3 gap-3 sm:gap-4">
                <div className="bg-white border border-[#E2E6EC] rounded-xl p-4 space-y-1">
                  <p className="text-xs text-[#64748B]">Percobaan</p>
                  <p className="font-display text-2xl font-bold text-[#0F172A] tabular-nums">{history.length}</p>
                </div>
                <div className="bg-white border border-[#E2E6EC] rounded-xl p-4 space-y-1">
                  <p className="text-xs text-[#64748B]">Skor Tertinggi</p>
                  <p className="font-display text-2xl font-bold text-[#1E3A8A] tabular-nums">
                    {bestScore}<span className="text-xs font-normal text-[#64748B]"> /180</span>
                  </p>
                </div>
                <div className="bg-white border border-[#E2E6EC] rounded-xl p-4 space-y-1">
                  <p className="text-xs text-[#64748B]">Kali Lulus</p>
                  <p className="font-display text-2xl font-bold text-[#047857] tabular-nums">{passCount}</p>
                </div>
              </div>

              {/* Trend Bar Chart */}
              {chartHistoryAsc.length >= 1 && (
                <div className="bg-white border border-[#E2E6EC] rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#64748B]">
                    <span>Grafik Skor Total ({chartHistoryAsc.length} percobaan terakhir)</span>
                    <span className="tabular-nums">Garis batas lulus: 80/180</span>
                  </div>
                  <div className="relative h-40 flex items-end gap-2 sm:gap-4 pt-4 pb-6 border-b border-[#E2E6EC]">
                    {/* 80/180 pass threshold line */}
                    <div
                      className="absolute left-0 right-0 border-t border-dashed border-[#047857]/60 pointer-events-none"
                      style={{ bottom: `calc(24px + ${(MOCK_EXAM_PASS_TOTAL / 180) * 100}% * 0.8)` }}
                    >
                      <span className="absolute -top-4 right-0 text-[10px] font-medium text-[#047857] bg-white px-1">
                        80
                      </span>
                    </div>
                    {chartHistoryAsc.map((h, i) => {
                      const pct = Math.max(4, (h.scores.total / 180) * 100);
                      return (
                        <div key={h.id} className="flex-1 flex flex-col items-center justify-end h-full relative">
                          <span className="text-[11px] font-semibold text-[#0F172A] tabular-nums mb-1">
                            {h.scores.total}
                          </span>
                          <div
                            className={`w-full max-w-[44px] rounded-t-md transition-all ${
                              h.passed ? 'bg-[#047857]' : 'bg-[#1E3A8A]/75'
                            }`}
                            style={{ height: `${pct * 0.8}%` }}
                            title={`#${i + 1}: ${h.scores.total}/180`}
                          />
                          <span className="absolute -bottom-5 text-[10px] text-[#64748B] tabular-nums">
                            #{history.length - chartHistoryAsc.length + i + 1}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* History List */}
              <div className="bg-white border border-[#E2E6EC] rounded-xl divide-y divide-[#E2E6EC]">
                {sortedHistoryDesc.map((h, idx) => {
                  const prev = sortedHistoryDesc[idx + 1];
                  const delta = prev ? h.scores.total - prev.scores.total : null;
                  return (
                    <div key={h.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
                              h.passed ? 'bg-[#047857]/10 text-[#047857]' : 'bg-[#B91C1C]/10 text-[#B91C1C]'
                            }`}
                          >
                            {h.passed ? 'LULUS' : 'BELUM LULUS'}
                          </span>
                          <span className="text-xs text-[#64748B] tabular-nums">{formatDateId(h.takenAt)}</span>
                          <span className="text-xs text-[#64748B] tabular-nums">· {formatDuration(h.elapsedSeconds)}</span>
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#475569] tabular-nums">
                          <span>Sesi 1: <strong className={h.scores.mojiGoi >= MOCK_EXAM_PASS_SECTION ? 'text-[#0F172A]' : 'text-[#B91C1C]'}>{h.scores.mojiGoi}/60</strong></span>
                          <span>Sesi 2: <strong className={h.scores.bunpouDokkai >= MOCK_EXAM_PASS_SECTION ? 'text-[#0F172A]' : 'text-[#B91C1C]'}>{h.scores.bunpouDokkai}/60</strong></span>
                          <span>Sesi 3: <strong className={h.scores.choukai >= MOCK_EXAM_PASS_SECTION ? 'text-[#0F172A]' : 'text-[#B91C1C]'}>{h.scores.choukai}/60</strong></span>
                          <span className="text-[#64748B]">Salah: {h.wrongCount}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 tabular-nums">
                        {delta !== null && (
                          <span
                            className={`text-xs font-semibold ${
                              delta > 0 ? 'text-[#047857]' : delta < 0 ? 'text-[#B91C1C]' : 'text-[#64748B]'
                            }`}
                          >
                            {delta > 0 ? `+${delta}` : delta}
                          </span>
                        )}
                        <span className="font-display text-xl font-bold text-[#0F172A]">
                          {h.scores.total}
                          <span className="text-xs font-normal text-[#64748B]">/180</span>
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>
    );
  }

  // =========================================================
  // PHASE: SESSION TRANSITION
  // =========================================================
  if (phase === 'transition') {
    const doneMeta = MOCK_EXAM_SESSIONS[sessionIdx];
    const doneQuestions = getQuestionsBySession(doneMeta.id);
    const doneAnswered = doneQuestions.filter((q) => answers[q.id] !== undefined).length;
    const nextMeta = MOCK_EXAM_SESSIONS[sessionIdx + 1];

    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="bg-white border border-[#E2E6EC] rounded-xl p-6 sm:p-8 space-y-6 text-center">
          <div className="space-y-2">
            <CheckCircle2 className="w-10 h-10 text-[#047857] mx-auto" aria-hidden="true" />
            <p className="text-xs font-semibold text-[#1E3A8A]">
              {sessionExpired ? 'Waktu Sesi Habis' : `Sesi ${doneMeta.number} Selesai`}
            </p>
            <h1 className="font-display text-2xl font-bold text-[#0F172A]">
              {doneMeta.title} Telah Dikumpulkan
            </h1>
            <p className="text-sm text-[#475569] tabular-nums">
              {doneAnswered} dari {doneQuestions.length} soal telah dijawab.
            </p>
          </div>

          <div className="bg-[#F7F8FA] border border-[#E2E6EC] rounded-xl p-5 text-left space-y-2">
            <p className="text-xs font-semibold text-[#1E3A8A]">
              Berikutnya: Sesi {nextMeta.number} dari 3
            </p>
            <h2 className="font-display text-lg font-bold text-[#0F172A]">{nextMeta.title}</h2>
            <p className="text-xs text-[#475569] leading-relaxed">{nextMeta.subtitle}</p>
            <div className="flex flex-wrap gap-4 pt-2 text-xs text-[#0F172A] font-medium tabular-nums">
              <span>Jumlah soal: {nextMeta.questionCount}</span>
              <span>Durasi: {nextMeta.durationMinutes} menit</span>
              {nextMeta.id === 'choukai' && (
                <span className="text-[#1E3A8A]">Maks. putar ulang audio: 2× per soal</span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={startNextSession}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-lg cursor-pointer min-h-[46px]"
          >
            <span>Mulai Sesi {nextMeta.number}: {nextMeta.title}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  // =========================================================
  // PHASE: ACTIVE TIMED SESSION
  // =========================================================
  if (phase === 'session' && currentQuestion) {
    const answeredInSession = sessionQuestions.filter((q) => answers[q.id] !== undefined).length;
    const unansweredCount = sessionQuestions.length - answeredInSession;
    const isLowTime = secondsLeft <= 120;
    const passage = currentQuestion.passageId ? MOCK_EXAM_PASSAGES[currentQuestion.passageId] : null;
    const usedPlays = playsUsed[currentQuestion.id] ?? 0;
    const remainingPlays = Math.max(0, CHOUKAI_MAX_REPLAYS - usedPlays);
    const isLastQuestion = questionIdx === sessionQuestions.length - 1;
    const isFinalSession = sessionIdx === MOCK_EXAM_SESSIONS.length - 1;

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
        {/* Session Status & Timer Bar */}
        <div className="bg-white border border-[#E2E6EC] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sticky top-[72px] z-20">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-[#1E3A8A] tabular-nums">
              Sesi {currentSession.number} / 3 · Soal {questionIdx + 1} dari {sessionQuestions.length}
            </p>
            <h1 className="font-display text-base font-bold text-[#0F172A]">{currentSession.title}</h1>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div
              aria-live="polite"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-bold tabular-nums ${
                isLowTime
                  ? 'bg-[#B91C1C]/8 border-[#B91C1C]/40 text-[#B91C1C]'
                  : 'bg-[#F7F8FA] border-[#E2E6EC] text-[#0F172A]'
              }`}
            >
              <Clock className="w-4 h-4" aria-hidden="true" />
              <span>{formatTimer(secondsLeft)}</span>
            </div>

            {!confirmExit ? (
              <button
                type="button"
                onClick={() => setConfirmExit(true)}
                className="text-xs font-medium text-[#64748B] hover:text-[#B91C1C] cursor-pointer"
              >
                Keluar
              </button>
            ) : (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[#B91C1C] font-medium">Batalkan ujian?</span>
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setPhase('intro');
                    setConfirmExit(false);
                  }}
                  className="px-2.5 py-1 bg-[#B91C1C] text-white rounded-md cursor-pointer"
                >
                  Ya
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmExit(false)}
                  className="px-2.5 py-1 border border-[#E2E6EC] text-[#475569] rounded-md cursor-pointer"
                >
                  Tidak
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white border border-[#E2E6EC] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-3">
            <span className="inline-block text-xs font-medium text-[#1E3A8A] bg-[#1E3A8A]/8 px-2.5 py-1 rounded-md">
              {currentQuestion.sectionLabel}
            </span>
            <h2 className="font-display text-lg font-semibold text-[#0F172A] leading-snug">
              {currentQuestion.prompt}
            </h2>
          </div>

          {/* Dokkai Reading Passage */}
          {passage && (
            <div className="bg-[#F7F8FA] border border-[#E2E6EC] rounded-xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#475569]">
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{passage.title}</span>
              </div>
              <p className="font-jp text-base sm:text-lg text-[#0F172A] leading-relaxed whitespace-pre-line">
                {passage.textJa}
              </p>
              {passage.readingNote && (
                <p className="text-xs text-[#64748B] pt-1">{passage.readingNote}</p>
              )}
            </div>
          )}

          {/* Standard Japanese Stimulus */}
          {currentQuestion.japaneseStimulus && (
            <div className="bg-[#F7F8FA] border border-[#E2E6EC] rounded-xl px-5 py-4">
              <p className="font-jp text-xl sm:text-2xl font-medium text-[#0F172A] leading-relaxed">
                {currentQuestion.japaneseStimulus}
              </p>
            </div>
          )}

          {/* JLPT N5 Sentence Ordering Frame (★) */}
          {currentQuestion.sentenceFrame && (
            <div className="bg-[#F7F8FA] border border-[#E2E6EC] rounded-xl p-5 space-y-4">
              <p className="font-jp text-xl sm:text-2xl font-semibold text-[#0F172A] tracking-wide">
                {currentQuestion.sentenceFrame}
              </p>
              {currentQuestion.wordBank && (
                <div className="flex flex-wrap gap-2">
                  {currentQuestion.wordBank.map((chip) => (
                    <span
                      key={chip}
                      className="font-jp text-sm font-medium text-[#0F172A] bg-white border border-[#CBD5E1] px-3 py-1.5 rounded-lg"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Choukai Audio Player (Strict 2x Replay Limit) */}
          {currentQuestion.audioScript && (
            <div className="bg-[#1E3A8A]/5 border border-[#1E3A8A]/20 rounded-xl p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Headphones className="w-5 h-5 text-[#1E3A8A] shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {currentQuestion.audioContextHint ?? 'Audio Soal Choukai'}
                    </p>
                    <p className="text-xs text-[#475569] tabular-nums">
                      Putar terpakai: {usedPlays} / {CHOUKAI_MAX_REPLAYS} · Transkrip dibuka di pembahasan akhir
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={remainingPlays === 0}
                  onClick={() => handlePlayChoukai(currentQuestion)}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors min-h-[44px] whitespace-nowrap shrink-0 ${
                    remainingPlays === 0
                      ? 'bg-[#E2E6EC] text-[#64748B] cursor-not-allowed'
                      : 'bg-[#1E3A8A] text-white hover:bg-[#172E6E] cursor-pointer'
                  } ${speakingId === currentQuestion.id ? 'ring-2 ring-[#1E3A8A]/40' : ''}`}
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {remainingPlays === 0
                      ? 'Batas Putar Tercapai (2/2)'
                      : usedPlays === 0
                      ? 'Putar Audio (Sisa 2×)'
                      : 'Putar Ulang (Sisa 1×)'}
                  </span>
                </button>
              </div>
              {audioError && <p className="text-xs text-[#B91C1C]">{audioError}</p>}
            </div>
          )}

          {/* Answer Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentQuestion.options.map((opt, optIdx) => {
              const selected = answers[currentQuestion.id] === optIdx;
              return (
                <button
                  key={optIdx}
                  type="button"
                  onClick={() =>
                    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optIdx }))
                  }
                  className={`p-4 rounded-xl border text-left flex items-start gap-3 min-h-[60px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40 ${
                    selected
                      ? 'bg-[#1E3A8A]/8 border-[#1E3A8A] text-[#1E3A8A]'
                      : 'bg-white border-[#E2E6EC] text-[#0F172A] hover:border-[#1E3A8A]/60 hover:bg-[#F7F8FA]'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-md text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                      selected ? 'bg-[#1E3A8A] text-white' : 'bg-[#F1F4F8] text-[#475569]'
                    }`}
                  >
                    {OPTION_LETTERS[optIdx]}
                  </span>
                  <span className="font-jp text-sm sm:text-base font-medium leading-snug">{opt}</span>
                </button>
              );
            })}
          </div>

          {/* Inline Finish Confirmation */}
          {confirmFinish && (
            <div className="p-4 rounded-xl border border-[#1E3A8A]/25 bg-[#1E3A8A]/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-[#0F172A]">
                {unansweredCount > 0
                  ? `Masih ada ${unansweredCount} soal belum dijawab di sesi ini. Soal kosong akan dihitung salah.`
                  : 'Semua soal di sesi ini sudah terjawab. Siap lanjut?'}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => completeCurrentSession(false)}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-lg cursor-pointer"
                >
                  {isFinalSession ? 'Selesai & Nilai' : 'Kumpulkan Sesi Ini'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmFinish(false)}
                  className="px-3 py-2 text-xs font-medium text-[#475569] bg-white border border-[#E2E6EC] rounded-lg cursor-pointer"
                >
                  Kembali
                </button>
              </div>
            </div>
          )}

          {/* Prev / Next Controls */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E6EC]">
            <button
              type="button"
              disabled={questionIdx === 0}
              onClick={() => {
                stopSpeaking();
                setSpeakingId(null);
                setQuestionIdx((prev) => Math.max(0, prev - 1));
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-[#475569] border border-[#E2E6EC] rounded-lg hover:bg-[#F7F8FA] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer min-h-[42px]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Sebelumnya</span>
            </button>

            <span className="text-xs text-[#64748B] tabular-nums">
              Terjawab {answeredInSession} / {sessionQuestions.length}
            </span>

            {!isLastQuestion ? (
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setSpeakingId(null);
                  setQuestionIdx((prev) => prev + 1);
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-medium text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-lg cursor-pointer min-h-[42px]"
              >
                <span>Selanjutnya</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmFinish(true)}
                className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-medium text-white bg-[#047857] hover:bg-[#065F46] rounded-lg cursor-pointer min-h-[42px]"
              >
                <span>{isFinalSession ? 'Selesai & Nilai Ujian' : `Selesai Sesi ${currentSession.number}`}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Question Number Grid */}
        <div className="bg-white border border-[#E2E6EC] rounded-xl p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <span>Navigasi Nomor Soal (Sesi {currentSession.number})</span>
            <button
              type="button"
              onClick={() => setConfirmFinish(true)}
              className="font-medium text-[#1E3A8A] hover:underline cursor-pointer"
            >
              {isFinalSession ? 'Kumpulkan Ujian' : `Akhiri Sesi ${currentSession.number}`}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {sessionQuestions.map((q, i) => {
              const isCurrent = i === questionIdx;
              const isAnswered = answers[q.id] !== undefined;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setSpeakingId(null);
                    setQuestionIdx(i);
                  }}
                  className={`w-9 h-9 rounded-lg text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-[#1E3A8A] text-white'
                      : isAnswered
                      ? 'bg-[#1E3A8A]/12 text-[#1E3A8A] border border-[#1E3A8A]/30'
                      : 'bg-[#F7F8FA] text-[#475569] border border-[#E2E6EC] hover:border-[#94A3B8]'
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================
  // PHASE: RESULT & FULL REVIEW
  // =========================================================
  if (phase === 'result' && latestResult) {
    const sectionStats = [
      {
        meta: MOCK_EXAM_SESSIONS[0],
        score: latestResult.scores.mojiGoi,
        correct: latestResult.correctCounts.mojiGoi,
      },
      {
        meta: MOCK_EXAM_SESSIONS[1],
        score: latestResult.scores.bunpouDokkai,
        correct: latestResult.correctCounts.bunpouDokkai,
      },
      {
        meta: MOCK_EXAM_SESSIONS[2],
        score: latestResult.scores.choukai,
        correct: latestResult.correctCounts.choukai,
      },
    ];

    const filteredQuestions = MOCK_EXAM_QUESTIONS.filter((q) => {
      if (reviewFilter === 'all') return true;
      if (reviewFilter === 'wrong') return latestAnswers[q.id] !== q.correctIndex;
      return q.sessionId === reviewFilter;
    });

    const totalPassedOk = latestResult.scores.total >= MOCK_EXAM_PASS_TOTAL;
    const allSectionsOk = sectionStats.every((s) => s.score >= MOCK_EXAM_PASS_SECTION);

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {/* Main Result Summary */}
        <div className="bg-white border border-[#E2E6EC] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2">
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-md ${
                    latestResult.passed ? 'bg-[#047857]/12 text-[#047857]' : 'bg-[#B91C1C]/12 text-[#B91C1C]'
                  }`}
                >
                  {latestResult.passed ? 'LULUS JLPT N5' : 'BELUM LULUS'}
                </span>
                <span className="text-xs text-[#64748B] tabular-nums">
                  Durasi: {formatDuration(latestResult.elapsedSeconds)}
                </span>
              </div>
              <h1 className="font-display text-3xl font-bold text-[#0F172A]">
                Hasil Simulasi Ujian N5
              </h1>
              <p className="text-sm text-[#475569] leading-relaxed">
                Total minimal{' '}
                <span className={totalPassedOk ? 'text-[#047857] font-semibold' : 'text-[#B91C1C] font-semibold'}>
                  80/180 ({totalPassedOk ? 'terpenuhi' : 'belum tercapai'})
                </span>{' '}
                dan tiap sesi minimal{' '}
                <span className={allSectionsOk ? 'text-[#047857] font-semibold' : 'text-[#B91C1C] font-semibold'}>
                  19/60 ({allSectionsOk ? 'terpenuhi' : 'ada sesi di bawah batas'})
                </span>
                .
              </p>
            </div>

            <div className="text-left md:text-right shrink-0">
              <p className="text-xs text-[#64748B]">Total Skor Skala</p>
              <p
                className={`font-display text-5xl font-bold tabular-nums ${
                  latestResult.passed ? 'text-[#047857]' : 'text-[#B91C1C]'
                }`}
              >
                {latestResult.scores.total}
                <span className="text-lg font-medium text-[#64748B]"> /180</span>
              </p>
            </div>
          </div>

          {/* Per-Session Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {sectionStats.map(({ meta, score, correct }) => {
              const secPass = score >= MOCK_EXAM_PASS_SECTION;
              const pct = Math.min(100, (score / 60) * 100);
              return (
                <div key={meta.id} className="bg-[#F7F8FA] border border-[#E2E6EC] rounded-xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0F172A]">Sesi {meta.number}: {meta.title}</span>
                    <span className={`font-semibold ${secPass ? 'text-[#047857]' : 'text-[#B91C1C]'}`}>
                      {secPass ? 'Lulus' : 'Kurang'}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between tabular-nums">
                    <span className="font-display text-2xl font-bold text-[#0F172A]">
                      {score}<span className="text-xs font-normal text-[#64748B]"> /60</span>
                    </span>
                    <span className="text-xs text-[#64748B]">
                      Benar {correct}/{meta.questionCount}
                    </span>
                  </div>
                  <div className="relative h-2 bg-[#E2E6EC] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${secPass ? 'bg-[#047857]' : 'bg-[#B91C1C]'}`}
                      style={{ width: `${pct}%` }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-[#0F172A]/60"
                      style={{ left: `${(MOCK_EXAM_PASS_SECTION / 60) * 100}%` }}
                      title="Ambang batas 19/60"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Action Row */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E6EC]">
            <p className="text-xs text-[#475569]">
              {latestResult.wrongCount > 0
                ? `${latestResult.wrongCount} soal yang salah/kosong telah otomatis masuk ke daftar Ulangi Materi Lemah.`
                : 'Luar biasa! Seluruh 40 soal dijawab dengan benar.'}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {latestResult.wrongCount > 0 && (
                <button
                  type="button"
                  onClick={onOpenWeakItems}
                  className="px-4 py-2 text-xs font-medium text-[#B91C1C] bg-[#B91C1C]/8 border border-[#B91C1C]/25 hover:bg-[#B91C1C]/15 rounded-lg cursor-pointer min-h-[40px]"
                >
                  Buka Materi Lemah ({latestResult.wrongCount})
                </button>
              )}
              <button
                type="button"
                onClick={() => setPhase('intro')}
                className="px-4 py-2 text-xs font-medium text-[#0F172A] border border-[#E2E6EC] hover:bg-[#F7F8FA] rounded-lg cursor-pointer min-h-[40px]"
              >
                Lihat Riwayat Skor
              </button>
              <button
                type="button"
                onClick={startExam}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-lg cursor-pointer min-h-[40px]"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ulangi Simulasi</span>
              </button>
            </div>
          </div>
        </div>

        {/* Full Review / Pembahasan Lengkap */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-[#0F172A]">Pembahasan Lengkap</h2>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'wrong', label: `Salah (${latestResult.wrongCount})` },
                  { id: 'all', label: `Semua (${MOCK_EXAM_QUESTIONS.length})` },
                  { id: 'mojiGoi', label: 'Sesi 1' },
                  { id: 'bunpouDokkai', label: 'Sesi 2' },
                  { id: 'choukai', label: 'Sesi 3' },
                ] as Array<{ id: ReviewFilter; label: string }>
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReviewFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer tabular-nums ${
                    reviewFilter === tab.id
                      ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                      : 'bg-white text-[#475569] border-[#E2E6EC] hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filteredQuestions.map((q) => {
              const userAns = latestAnswers[q.id];
              const isCorrect = userAns === q.correctIndex;
              const isUnanswered = userAns === undefined;
              const meta = MOCK_EXAM_SESSIONS.find((s) => s.id === q.sessionId)!;
              const qNumber = getQuestionsBySession(q.sessionId).findIndex((x) => x.id === q.id) + 1;

              return (
                <div
                  key={q.id}
                  className={`bg-white border rounded-xl p-5 space-y-3 ${
                    isCorrect ? 'border-[#E2E6EC]' : 'border-[#B91C1C]/35'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] tabular-nums">
                      <span className="font-semibold text-[#0F172A]">
                        Sesi {meta.number} · No. {qNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{q.sectionLabel}</span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        isCorrect ? 'text-[#047857]' : 'text-[#B91C1C]'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      {isCorrect ? 'Benar' : isUnanswered ? 'Tidak Dijawab' : 'Salah'}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-[#0F172A]">{q.prompt}</p>

                  {q.japaneseStimulus && (
                    <p className="font-jp text-lg font-medium text-[#0F172A]">{q.japaneseStimulus}</p>
                  )}

                  {q.sentenceFrame && (
                    <p className="font-jp text-base font-medium text-[#0F172A] bg-[#F7F8FA] px-3 py-2 rounded-lg">
                      {q.sentenceFrame}
                    </p>
                  )}

                  {q.audioScript && (
                    <div className="bg-[#F7F8FA] border border-[#E2E6EC] rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <p className="font-jp text-sm text-[#0F172A] leading-relaxed">{q.audioScript}</p>
                      <AudioButton text={q.audioScript} label="Putar Audio" size="sm" />
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div
                      className={`p-3 rounded-lg border ${
                        isCorrect
                          ? 'bg-[#047857]/6 border-[#047857]/25 text-[#047857]'
                          : 'bg-[#B91C1C]/6 border-[#B91C1C]/25 text-[#B91C1C]'
                      }`}
                    >
                      <span className="block text-[11px] opacity-80">Jawabanmu</span>
                      <span className="font-jp font-semibold text-sm">
                        {isUnanswered ? '— (Kosong)' : `${OPTION_LETTERS[userAns]}. ${q.options[userAns]}`}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg border bg-[#047857]/6 border-[#047857]/25 text-[#047857]">
                      <span className="block text-[11px] opacity-80">Kunci Jawaban</span>
                      <span className="font-jp font-semibold text-sm">
                        {OPTION_LETTERS[q.correctIndex]}. {q.options[q.correctIndex]}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-[#475569] leading-relaxed">{q.explanation}</p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  return null;
}
