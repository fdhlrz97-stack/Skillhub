import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Lock } from 'lucide-react';
import type { Lesson, LessonProgress, LessonStep, QuizQuestion, Stage } from '../types/curriculum';
import { isFiveStepLesson } from '../data/textbookOrder';
import { CoreStep } from './CoreStep';
import { VocabStep } from './VocabStep';
import { DialogueStep } from './DialogueStep';
import { RenshuuStep } from './RenshuuStep';
import { QuizStep } from './QuizStep';

interface LessonPlayerProps {
  stage: Stage;
  lesson: Lesson;
  lessonProgress: LessonProgress;
  passingScorePercent: number;
  nextLesson: Lesson | null;
  onBack: () => void;
  onCompleteCore: () => void;
  onToggleMemorized: (vocabId: string) => void;
  onDrillPassed: () => void;
  onCompleteDialogues: () => void;
  onCompleteRenshuu: () => void;
  onRecordWrong: (question: QuizQuestion) => void;
  onFinishQuiz: (scorePercent: number, passed: boolean) => void;
  onOpenNextLesson: (next: Lesson) => void;
}

export function LessonPlayer({
  stage,
  lesson,
  lessonProgress,
  passingScorePercent,
  nextLesson,
  onBack,
  onCompleteCore,
  onToggleMemorized,
  onDrillPassed,
  onCompleteDialogues,
  onCompleteRenshuu,
  onRecordWrong,
  onFinishQuiz,
  onOpenNextLesson,
}: LessonPlayerProps) {
  const fiveStep = isFiveStepLesson(lesson);
  const dialoguesDone = Boolean(lessonProgress.dialoguesCompleted || lessonProgress.passed);
  const renshuuDone = Boolean(lessonProgress.renshuuPassed || lessonProgress.passed);

  const [step, setStep] = useState<LessonStep>(() => {
    if (fiveStep) {
      if (!lessonProgress.drillPassed) return 1;
      if (!lessonProgress.coreCompleted) return 2;
      if (!dialoguesDone) return 3;
      if (!renshuuDone) return 4;
      return 5;
    }
    if (!lessonProgress.coreCompleted) return 1;
    if (!lessonProgress.drillPassed) return 2;
    return 3;
  });

  const [audioNotice, setAudioNotice] = useState<string | null>(null);

  const stepsMeta: Array<{ num: LessonStep; title: string; unlocked: boolean; done: boolean }> =
    fiveStep
      ? [
          {
            num: 1,
            title: 'Kosakata',
            unlocked: true,
            done: lessonProgress.drillPassed,
          },
          {
            num: 2,
            title: 'Materi Inti',
            unlocked: lessonProgress.drillPassed,
            done: lessonProgress.coreCompleted,
          },
          {
            num: 3,
            title: 'Contoh Dialog',
            unlocked: lessonProgress.drillPassed && lessonProgress.coreCompleted,
            done: dialoguesDone,
          },
          {
            num: 4,
            title: 'Latihan',
            unlocked: lessonProgress.drillPassed && lessonProgress.coreCompleted && dialoguesDone,
            done: renshuuDone,
          },
          {
            num: 5,
            title: 'Evaluasi Akhir',
            unlocked:
              lessonProgress.drillPassed &&
              lessonProgress.coreCompleted &&
              dialoguesDone &&
              renshuuDone,
            done: lessonProgress.passed,
          },
        ]
      : [
          { num: 1, title: 'Materi Inti', unlocked: true, done: lessonProgress.coreCompleted },
          {
            num: 2,
            title: `Kosakata (${lesson.mandatory_vocab.length} kata)`,
            unlocked: lessonProgress.coreCompleted,
            done: lessonProgress.drillPassed,
          },
          {
            num: 3,
            title: 'Evaluasi Akhir',
            unlocked: lessonProgress.coreCompleted && lessonProgress.drillPassed,
            done: lessonProgress.passed,
          },
        ];

  const handleAudioError = (msg: string) => {
    setAudioNotice(msg);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Lesson Breadcrumb & Title */}
      <div className="space-y-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Peta Belajar</span>
        </button>

        <div className="space-y-1">
          <p className="text-xs font-medium text-[#2563EB] tabular-nums">
            Tahap {stage.stageNumber} · Pelajaran {lesson.code}
            {lesson.textbook?.textbookRef ? ` · ${lesson.textbook.textbookRef}` : ''} ·{' '}
            {lesson.estimatedMinutes} menit
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            {lesson.title}
          </h1>
          <p className="text-sm text-[#475569]">{lesson.subtitle}</p>
        </div>

        {/* Sequential Step Bar (5-Step Textbook Cycle or 3-Step Script/Kanji/Vocab Cycle) */}
        <div
          className={`grid gap-2 pt-2 ${
            fiveStep ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-1 sm:grid-cols-3'
          }`}
        >
          {stepsMeta.map((s) => {
            const active = step === s.num;
            return (
              <button
                key={s.num}
                type="button"
                disabled={!s.unlocked}
                onClick={() => s.unlocked && setStep(s.num)}
                className={`px-3.5 py-3 rounded-lg border text-left transition-colors flex items-center justify-between gap-2 min-h-[48px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40 ${
                  active
                    ? 'bg-white border-[#2563EB] text-[#0F172A]'
                    : s.unlocked
                    ? 'bg-white border-[#E2E6EC] hover:border-[#2563EB]/50 text-[#475569] cursor-pointer'
                    : 'bg-[#F1F4F8] border-[#E2E6EC] text-[#64748B] cursor-not-allowed'
                }`}
              >
                <span className="text-xs font-semibold truncate">
                  {s.num}. {s.title}
                </span>
                {s.done ? (
                  <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0" aria-hidden="true" />
                ) : !s.unlocked ? (
                  <Lock className="w-3.5 h-3.5 text-[#64748B] shrink-0" aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {audioNotice && (
        <div className="p-3.5 bg-[#FFFBEB] border border-[#F59E0B]/40 rounded-lg flex items-center justify-between gap-3 text-xs text-[#92400E]">
          <span>{audioNotice}</span>
          <button
            type="button"
            onClick={() => setAudioNotice(null)}
            className="font-medium underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {/* 5-STEP TEXTBOOK CYCLE (Kotoba → Bunkei → Reibun & Kaiwa → Renshuu A-C → Mondai) */}
      {fiveStep ? (
        <>
          {step === 1 && (
            <VocabStep
              lesson={lesson}
              memorizedIds={lessonProgress.memorizedVocabIds}
              drillPassed={lessonProgress.drillPassed}
              onToggleMemorized={onToggleMemorized}
              onDrillPassed={onDrillPassed}
              onProceedToQuiz={() => setStep(2)}
              onAudioError={handleAudioError}
              stepTitle={`Langkah 1 · Kosakata Bab Ini (${lesson.mandatory_vocab.length} kata)`}
              nextLabel="Lanjut ke Materi Inti"
              nextStepName="Langkah 2 (Materi Inti & Pola Kalimat)"
            />
          )}

          {step === 2 && (
            <CoreStep
              lesson={lesson}
              completed={lessonProgress.coreCompleted}
              onComplete={() => {
                onCompleteCore();
                setStep(3);
              }}
              onAudioError={handleAudioError}
              stepTitle="Langkah 2 · Materi Inti & Pola Kalimat"
              stepSubtitle="Pelajari pola kalimat, penjelasan praktis bahasa Indonesia, dan perbedaan partikel yang sering tertukar."
              nextStepNote="Setelah memahami pola kalimat, lanjutkan ke Langkah 3 untuk membaca dan mendengarkan contoh dialog."
              ctaLabelCompleted="Lanjut ke Contoh Dialog"
              ctaLabelPending="Saya Paham, Lanjutkan"
            />
          )}

          {step === 3 && (
            <DialogueStep
              lesson={lesson}
              completed={dialoguesDone}
              onComplete={() => {
                onCompleteDialogues();
                setStep(4);
              }}
              onAudioError={handleAudioError}
            />
          )}

          {step === 4 && (
            <RenshuuStep
              lesson={lesson}
              completed={renshuuDone}
              onComplete={() => {
                onCompleteRenshuu();
                setStep(5);
              }}
              onAudioError={handleAudioError}
            />
          )}

          {step === 5 && (
            <QuizStep
              lesson={lesson}
              passingScorePercent={passingScorePercent}
              bestScore={lessonProgress.bestQuizScore}
              onRecordWrong={onRecordWrong}
              onFinishQuiz={onFinishQuiz}
              onNextLesson={nextLesson ? () => onOpenNextLesson(nextLesson) : null}
              onBackToRoadmap={onBack}
              onAudioError={handleAudioError}
              stepTitle="Langkah 5 · Evaluasi Akhir Bab"
            />
          )}
        </>
      ) : (
        /* 3-STEP FLOW FOR SCRIPT / ANGKA / KANJI / EXPANSION VOCAB */
        <>
          {step === 1 && (
            <CoreStep
              lesson={lesson}
              completed={lessonProgress.coreCompleted}
              onComplete={() => {
                onCompleteCore();
                setStep(2);
              }}
              onAudioError={handleAudioError}
            />
          )}

          {step === 2 && (
            <VocabStep
              lesson={lesson}
              memorizedIds={lessonProgress.memorizedVocabIds}
              drillPassed={lessonProgress.drillPassed}
              onToggleMemorized={onToggleMemorized}
              onDrillPassed={onDrillPassed}
              onProceedToQuiz={() => setStep(3)}
              onAudioError={handleAudioError}
            />
          )}

          {step === 3 && (
            <QuizStep
              lesson={lesson}
              passingScorePercent={passingScorePercent}
              bestScore={lessonProgress.bestQuizScore}
              onRecordWrong={onRecordWrong}
              onFinishQuiz={onFinishQuiz}
              onNextLesson={nextLesson ? () => onOpenNextLesson(nextLesson) : null}
              onBackToRoadmap={onBack}
              onAudioError={handleAudioError}
            />
          )}
        </>
      )}
    </div>
  );
}
