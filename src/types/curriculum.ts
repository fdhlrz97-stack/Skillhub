export type CoreItemType = 'kana' | 'kana_group' | 'kanji' | 'grammar';

export interface CoreItem {
  id: string;
  type: CoreItemType;
  character: string;
  reading: string;
  meaning?: string;
  /** Audio text spoken with ja-JP Web Speech API */
  audioText: string;
  /** Concise note (Indonesian, <= 3 sentences for grammar) */
  note?: string;
  /** Used for Dakuten / Handakuten row groups */
  subItems?: Array<{
    character: string;
    romaji: string;
    audioText: string;
  }>;
  /** Kanji-specific metadata */
  onyomi?: string;
  kunyomi?: string;
  exampleJa?: string;
  exampleReading?: string;
  exampleRomaji?: string;
  exampleMeaning?: string;
  /** Additional everyday N5 compound examples (2+ per newly added Kanji) */
  examples?: Array<{
    ja: string;
    reading: string;
    romaji: string;
    meaning: string;
    audioText: string;
    readingType?: 'Kun' | 'On';
  }>;
  /** Grammar-specific metadata */
  pattern?: string;
}

export interface VocabItem {
  id: string;
  word: string;
  reading: string;
  romaji: string;
  meaning: string;
  category: string;
  audioText: string;
  exampleJa?: string;
  exampleMeaning?: string;
  /** Whether the word displays Kanji (must be false in Stage 1 & 2) */
  hasKanji?: boolean;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  /** Optional Japanese display stimulus */
  japaneseStimulus?: string;
  /** Optional audio text button on the question */
  audioText?: string;
  /** Category label for review context */
  topic: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SpecialReadingRule {
  id: string;
  symbol: string;
  readAs: string;
  title: string;
  explanation: string;
  exampleJa: string;
  exampleRomaji: string;
  exampleMeaning: string;
  audioText: string;
}

export interface ParticleConfusionNote {
  pair: string;
  difference: string;
  exampleA: { ja: string; romaji: string; meaning: string };
  exampleB: { ja: string; romaji: string; meaning: string };
}

export interface DialogueLine {
  speaker: string;
  ja: string;
  reading: string;
  romaji: string;
  meaning: string;
  audioText: string;
}

export interface LessonDialogue {
  id: string;
  title: string;
  situation: string;
  lines: DialogueLine[];
}

export type RenshuuTier = 'A' | 'B' | 'C';

export interface RenshuuChoiceItem {
  id: string;
  tier: 'A' | 'B' | 'C';
  kind: 'choice';
  label: string;
  prompt: string;
  japaneseStimulus?: string;
  audioText?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface RenshuuOrderItem {
  id: string;
  tier: 'B';
  kind: 'order';
  label: string;
  prompt: string;
  meaningHint: string;
  tokens: string[];
  correctOrder: string[];
  romajiAnswer: string;
  explanation: string;
}

export type RenshuuItem = RenshuuChoiceItem | RenshuuOrderItem;

export interface LessonTextbookData {
  /** Uses mandatory 5-step textbook cycle (Kotoba → Bunkei → Reibun & Kaiwa → Renshuu A-B-C → Mondai) */
  isFiveStepGrammar?: boolean;
  /** Optional chapter label matching Minna no Nihongo / Genki progression */
  textbookRef?: string;
  /** Special script reading rules shown prominently on Tahap 1 lessons */
  specialReadingRules?: SpecialReadingRule[];
  /** Common particle/pattern confusion notes shown in Bunkei step */
  particleConfusions?: ParticleConfusionNote[];
  /** 3–4 short Reibun & Kaiwa dialogues for Langkah 3 */
  dialogues?: LessonDialogue[];
  /** Graded Renshuu A → B → C exercises for Langkah 4 */
  renshuu?: RenshuuItem[];
}

export interface Lesson {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  isReady: boolean;
  estimatedMinutes: number;
  /** Shows which chapters are covered by cumulative quiz rules */
  scopeNote: string;
  core_items: CoreItem[];
  mandatory_vocab: VocabItem[];
  quiz_questions: QuizQuestion[];
  /** Optional textbook enrichment metadata (populated via textbookOrder/textbookEnrichment) */
  textbook?: LessonTextbookData;
}

export interface Stage {
  id: string;
  stageNumber: number;
  title: string;
  shortTitle: string;
  description: string;
  targetSummary: string;
  lessons: Lesson[];
}

export interface CurriculumData {
  version: string;
  updatedAt: string;
  passingScorePercent: number;
  stages: Stage[];
}

export interface LessonProgress {
  coreCompleted: boolean;
  memorizedVocabIds: string[];
  drillPassed: boolean;
  dialoguesCompleted?: boolean;
  renshuuPassed?: boolean;
  bestQuizScore: number | null;
  quizAttempts: number;
  passed: boolean;
  passedAt: string | null;
}

export interface WeakQuestionRecord {
  questionId: string;
  lessonId: string;
  lessonCode: string;
  lessonTitle: string;
  missCount: number;
  lastMissedAt: string;
  /** Prompt snapshot so review still works cleanly */
  prompt: string;
  japaneseStimulus?: string;
  audioText?: string;
  topic: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface MockExamHistoryRecord {
  id: string;
  takenAt: string;
  scores: {
    mojiGoi: number;
    bunpouDokkai: number;
    choukai: number;
    total: number;
  };
  correctCounts: {
    mojiGoi: number;
    bunpouDokkai: number;
    choukai: number;
  };
  passed: boolean;
  wrongCount: number;
  elapsedSeconds: number;
}

export type MockExamSessionId = 'mojiGoi' | 'bunpouDokkai' | 'choukai';

export interface MockExamPassage {
  id: string;
  title: string;
  textJa: string;
  readingNote?: string;
}

export interface MockExamQuestion {
  id: string;
  sessionId: MockExamSessionId;
  sectionLabel: string;
  prompt: string;
  japaneseStimulus?: string;
  /** Sentence frame for JLPT N5 ordering (★) questions */
  sentenceFrame?: string;
  /** Optional list of shuffled word chips displayed above options for ★ questions */
  wordBank?: string[];
  /** Reference reading passage ID for Dokkai questions */
  passageId?: string;
  /** Spoken Japanese dialogue/question for Choukai (Web Speech API ja-JP) */
  audioScript?: string;
  /** Optional short speaker/context hint shown during listening */
  audioContextHint?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface MockExamSessionMeta {
  id: MockExamSessionId;
  number: 1 | 2 | 3;
  title: string;
  shortTitle: string;
  subtitle: string;
  durationMinutes: number;
  questionCount: number;
  maxScaledScore: number;
  passThreshold: number;
}

export type ActiveLanguage = 'ja' | 'excel' | 'other' | 'add';

export interface UserProgress {
  schemaVersion: number;
  lastUpdated: string;
  activeLessonId: string;
  previewUnlockAll: boolean;
  lessons: Record<string, LessonProgress>;
  weakQuestions: Record<string, WeakQuestionRecord>;
  mockExamHistory: MockExamHistoryRecord[];
  xp: number;
  streakDays: number;
  lastActiveDate: string | null;
}

export type AppView = 'roadmap' | 'lesson' | 'vocab' | 'reference' | 'weak' | 'mock' | 'progress';
export type LessonStep = 1 | 2 | 3 | 4 | 5;
