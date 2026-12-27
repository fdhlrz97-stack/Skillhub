import { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import type { Lesson, QuizQuestion } from '../types/curriculum';
import { AudioButton } from './AudioButton';

interface QuizStepProps {
  lesson: Lesson;
  passingScorePercent: number;
  bestScore: number | null;
  onRecordWrong: (question: QuizQuestion) => void;
  onFinishQuiz: (scorePercent: number, passed: boolean) => void;
  onNextLesson: (() => void) | null;
  onBackToRoadmap: () => void;
  onAudioError: (msg: string) => void;
  stepTitle?: string;
}

export function QuizStep({
  lesson,
  passingScorePercent,
  bestScore,
  onRecordWrong,
  onFinishQuiz,
  onNextLesson,
  onBackToRoadmap,
  onAudioError,
  stepTitle = 'Langkah 3 · Evaluasi Akhir Bab',
}: QuizStepProps) {
  const questions = lesson.quiz_questions;
  const [index, setIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const currentQuestion = questions[index];
  const hasAnswered = selectedIdx !== null;
  const isCorrect = currentQuestion && selectedIdx === currentQuestion.correctIndex;

  const handleChoose = (optIdx: number) => {
    if (hasAnswered || !currentQuestion) return;
    setSelectedIdx(optIdx);
    if (optIdx === currentQuestion.correctIndex) {
      setCorrectCount((prev) => prev + 1);
    } else {
      onRecordWrong(currentQuestion);
    }
  };

  const handleNext = () => {
    if (index < questions.length - 1) {
      setIndex((prev) => prev + 1);
      setSelectedIdx(null);
    } else {
      const scorePercent = Math.round((correctCount / questions.length) * 100);
      const passed = scorePercent >= passingScorePercent;
      setFinished(true);
      onFinishQuiz(scorePercent, passed);
    }
  };

  const handleRetry = () => {
    setIndex(0);
    setSelectedIdx(null);
    setCorrectCount(0);
    setFinished(false);
  };

  if (finished) {
    const scorePercent = Math.round((correctCount / questions.length) * 100);
    const passed = scorePercent >= passingScorePercent;

    return (
      <div className="bg-white border border-[#E2E6EC] rounded-xl p-8 sm:p-10 text-center space-y-6 max-w-2xl mx-auto">
        {passed ? (
          <CheckCircle2 className="w-12 h-12 text-[#047857] mx-auto" aria-hidden="true" />
        ) : (
          <XCircle className="w-12 h-12 text-[#B91C1C] mx-auto" aria-hidden="true" />
        )}

        <div className="space-y-2">
          <p className={`text-xs font-medium ${passed ? 'text-[#047857]' : 'text-[#B91C1C]'}`}>
            {passed ? 'Lulus Evaluasi' : 'Belum Mencapai Nilai Lulus'}
          </p>
          <h2 className="font-display text-4xl font-bold text-[#0F172A] tabular-nums">
            {scorePercent}%
          </h2>
          <p className="text-sm text-[#475569] tabular-nums">
            Benar {correctCount} dari {questions.length} soal · Batas nilai lulus {passingScorePercent}%
          </p>
          <p className="text-sm text-[#475569] pt-1 max-w-md mx-auto leading-relaxed">
            {passed
              ? 'Selamat! Pelajaran berikutnya di Peta Belajar sudah terbuka. Soal yang sempat salah juga tersimpan di menu Materi Lemah untuk diulas kembali.'
              : 'Soal yang belum tepat sudah disimpan otomatis ke menu Materi Lemah. Silakan pelajari kembali dan coba lagi untuk membuka pelajaran berikutnya.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#0F172A] bg-white border border-[#E2E6EC] hover:bg-[#F7F8FA] rounded-lg cursor-pointer min-h-[44px]"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Ulangi Evaluasi</span>
          </button>

          {passed && onNextLesson ? (
            <button
              type="button"
              onClick={onNextLesson}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-lg cursor-pointer min-h-[44px]"
            >
              <span>Lanjut ke Pelajaran Berikutnya</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onBackToRoadmap}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-lg cursor-pointer min-h-[44px]"
            >
              <span>Kembali ke Peta Belajar</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!currentQuestion) return null;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0F172A]">{stepTitle}</h2>
          <p className="text-sm text-[#475569] mt-0.5 tabular-nums">
            {lesson.scopeNote} {bestScore !== null ? `Skor terbaik: ${bestScore}%.` : ''}
          </p>
        </div>
        <span className="text-xs font-medium text-[#475569] tabular-nums whitespace-nowrap shrink-0">
          Soal {index + 1} / {questions.length}
        </span>
      </div>

      {/* Linear Progress Bar */}
      <div className="w-full h-1.5 bg-[#E2E6EC] rounded-full overflow-hidden">
        <div
          className="h-full bg-[#1E3A8A] transition-all duration-200"
          style={{ width: `${((index + (hasAnswered ? 1 : 0)) / questions.length) * 100}%` }}
        />
      </div>

      <div className="bg-white border border-[#E2E6EC] rounded-xl p-6 sm:p-8 space-y-6">
        <div className="space-y-3">
          <p className="text-xs text-[#64748B]">{currentQuestion.topic}</p>
          <h3 className="font-display text-lg sm:text-xl font-semibold text-[#0F172A] leading-snug">
            {currentQuestion.prompt}
          </h3>

          {(currentQuestion.japaneseStimulus || currentQuestion.audioText) && (
            <div className="flex flex-wrap items-center gap-4 pt-2">
              {currentQuestion.japaneseStimulus && (
                <span className="font-jp text-3xl sm:text-4xl font-bold text-[#0F172A]">
                  {currentQuestion.japaneseStimulus}
                </span>
              )}
              {currentQuestion.audioText && (
                <AudioButton
                  text={currentQuestion.audioText}
                  label="Putar Audio"
                  size="sm"
                  onError={onAudioError}
                />
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {currentQuestion.options.map((opt, optIdx) => {
            const isChosen = selectedIdx === optIdx;
            const isRightOption = optIdx === currentQuestion.correctIndex;

            let btnStyle = 'bg-white border-[#E2E6EC] text-[#0F172A] hover:border-[#1E3A8A] cursor-pointer';
            if (hasAnswered) {
              if (isRightOption) {
                btnStyle = 'bg-[#047857]/10 border-[#047857] text-[#047857] cursor-default';
              } else if (isChosen && !isRightOption) {
                btnStyle = 'bg-[#B91C1C]/10 border-[#B91C1C] text-[#B91C1C] cursor-default';
              } else {
                btnStyle = 'bg-[#F7F8FA] border-[#E2E6EC] text-[#64748B] cursor-default';
              }
            }

            return (
              <button
                key={optIdx}
                type="button"
                disabled={hasAnswered}
                onClick={() => handleChoose(optIdx)}
                className={`p-4 rounded-lg border text-left transition-colors flex items-center justify-between gap-3 min-h-[56px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40 ${btnStyle}`}
              >
                <span className="font-jp text-base font-medium">{opt}</span>
                {hasAnswered && isRightOption && <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />}
                {hasAnswered && isChosen && !isRightOption && <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>

        {hasAnswered && (
          <div className={`p-4 rounded-lg border space-y-1 ${isCorrect ? 'bg-[#047857]/6 border-[#047857]/30' : 'bg-[#B91C1C]/6 border-[#B91C1C]/30'}`}>
            <p className={`text-xs font-semibold ${isCorrect ? 'text-[#047857]' : 'text-[#B91C1C]'}`}>
              {isCorrect ? 'Benar' : 'Kurang tepat — tersimpan di Materi Lemah'}
            </p>
            <p className="text-sm text-[#0F172A] leading-relaxed">{currentQuestion.explanation}</p>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <button
            type="button"
            disabled={!hasAnswered}
            onClick={handleNext}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1E3A8A] hover:bg-[#172E6E] disabled:bg-[#CBD5E1] disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer min-h-[44px]"
          >
            <span>{index < questions.length - 1 ? 'Soal Berikutnya' : 'Lihat Hasil Evaluasi'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
