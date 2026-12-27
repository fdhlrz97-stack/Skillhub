import type { CurriculumData, Lesson, Stage } from '../types/curriculum';
import {
  AISATSU_LESSON,
  TAHAP_1_SPECIAL_READING_RULES,
  TEXTBOOK_ENRICHMENT,
} from './textbookEnrichment';
import {
  KANJI_ADDITIONS_BY_LESSON,
  KANJI_VERBS_LESSON,
} from './kanjiN5Additions';
import { BALANCED_KANJI_EXAMPLES } from './kanjiExamples';

const SCRIPT_RULE_TARGETS = new Set(['t1-1', 't1-6', 't1-10', 't1-12', 't2-11']);

function pickRulesForLesson(lessonId: string) {
  if (lessonId === 't1-1') return TAHAP_1_SPECIAL_READING_RULES;
  if (lessonId === 't1-6') {
    return TAHAP_1_SPECIAL_READING_RULES.filter((r) => r.id === 'rule-ha-wa' || r.id === 'rule-he-e');
  }
  if (lessonId === 't1-10') {
    return TAHAP_1_SPECIAL_READING_RULES.filter((r) => r.id === 'rule-wo-o');
  }
  if (lessonId === 't1-12') {
    return TAHAP_1_SPECIAL_READING_RULES.filter((r) => r.id === 'rule-long-vowel' || r.id === 'rule-devoiced');
  }
  if (lessonId === 't2-11') {
    return TAHAP_1_SPECIAL_READING_RULES.filter((r) => r.id === 'rule-long-vowel');
  }
  return undefined;
}

/**
 * Reorganizes raw curriculum.json into canonical Minna no Nihongo / Genki
 * textbook progression while preserving 100% of existing lesson IDs, vocab IDs,
 * quiz IDs, and localStorage progress records.
 */
export function buildTextbookCurriculum(raw: CurriculumData): CurriculumData {
  const byId = new Map<string, Lesson>();
  for (const stage of raw.stages) {
    for (const lesson of stage.lessons) {
      byId.set(lesson.id, lesson);
    }
  }

  const cloneWithCode = (
    lesson: Lesson,
    newCode: string,
    extraNote?: string
  ): Lesson => {
    const enrichment = TEXTBOOK_ENRICHMENT[lesson.id];
    const specialReadingRules = SCRIPT_RULE_TARGETS.has(lesson.id)
      ? pickRulesForLesson(lesson.id)
      : undefined;
    const extraKanji = KANJI_ADDITIONS_BY_LESSON[lesson.id];

    const mergedCoreItems = (
      extraKanji ? [...lesson.core_items, ...extraKanji] : lesson.core_items
    ).map((item) => {
      if (item.type === 'kanji' && BALANCED_KANJI_EXAMPLES[item.character]) {
        return {
          ...item,
          examples: BALANCED_KANJI_EXAMPLES[item.character],
        };
      }
      return item;
    });

    return {
      ...lesson,
      code: newCode,
      scopeNote: extraNote ?? lesson.scopeNote,
      core_items: mergedCoreItems,
      textbook:
        enrichment || specialReadingRules
          ? {
              ...enrichment,
              ...(specialReadingRules ? { specialReadingRules } : {}),
            }
          : lesson.textbook,
    };
  };

  const get = (id: string): Lesson | null => byId.get(id) ?? null;

  // Tahap 1: Sistem Aksara Lengkap (Hiragana Gojuon → Dakuten/Handakuten/Yōon/Sokuon → Katakana + ー)
  const stage1Ids = [
    't1-1', 't1-2', 't1-3', 't1-4', 't1-5', 't1-6', 't1-7', 't1-8', 't1-9', 't1-10', 't1-11', 't1-12',
    't2-1', 't2-2', 't2-3', 't2-4', 't2-5', 't2-6', 't2-7', 't2-8', 't2-9', 't2-10', 't2-11',
  ];
  const stage1Lessons = stage1Ids
    .map((id) => get(id))
    .filter((l): l is Lesson => l !== null)
    .map((lesson, idx) => cloneWithCode(lesson, `1.${idx + 1}`));

  // Tahap 2: Salam Harian (Aisatsu), Angka, Waktu, Hari & Tanggal
  const stage2Lessons: Lesson[] = [
    cloneWithCode(AISATSU_LESSON, '2.1'),
    ...[get('t3-1'), get('t3-3')]
      .filter((l): l is Lesson => l !== null)
      .map((lesson, idx) =>
        cloneWithCode(
          lesson,
          `2.${idx + 2}`,
          idx === 0
            ? 'Angka, hitungan jam & menit lengkap (termasuk pengenalan awal Kanji angka).'
            : 'Nama hari, bulan & tanggal lengkap (termasuk pengenalan awal Kanji kalender).'
        )
      ),
  ];

  // Tahap 3: Pola Kalimat & Tata Bahasa Berjenjang (Minna no Nihongo Bab 1–25)
  // Every chapter uses the mandatory 5-step textbook cycle.
  const stage3Order: Array<{ id: string; note: string }> = [
    { id: 't5-1', note: 'Siklus 5 langkah · Setara Minna Bab 1 (A は B です).' },
    { id: 't5-2', note: 'Siklus 5 langkah · Setara Minna Bab 2–3 (Kore/Sore/Are & Koko/Soko/Asoko).' },
    { id: 't4-1', note: 'Siklus 5 langkah · Setara Minna Bab 4–6 (Bentuk sopan -masu).' },
    { id: 't5-3', note: 'Siklus 5 langkah · Setara Minna Bab 5–6 (Partikel を, で & へ).' },
    { id: 't5-4', note: 'Siklus 5 langkah · Setara Minna Bab 4, 7–10 (Partikel に, から & まで).' },
    { id: 't5-5', note: 'Siklus 5 langkah · Setara Minna Bab 8–12 (Partikel が, と & Kata Sifat -i/-na).' },
    { id: 't4-2', note: 'Siklus 5 langkah · Setara Minna Bab 18 (Bentuk kamus / Jishokei).' },
    { id: 't4-3', note: 'Siklus 5 langkah · Setara Minna Bab 14–16 (Bentuk -te).' },
    { id: 't4-4', note: 'Siklus 5 langkah · Setara Minna Bab 17 (Bentuk -nai).' },
    { id: 't5-6', note: 'Siklus 5 langkah · Setara Minna Bab 13–25 (Pola lanjutan N5).' },
  ];
  const stage3Lessons = stage3Order
    .map(({ id, note }) => {
      const lesson = get(id);
      return lesson ? { lesson, note } : null;
    })
    .filter((x): x is { lesson: Lesson; note: string } => x !== null)
    .map(({ lesson, note }, idx) => cloneWithCode(lesson, `3.${idx + 1}`, note));

  // Tahap 4: Kanji Dasar N5 (Genap 103 Kanji) — diperkenalkan bertahap setelah tata bahasa dasar berjalan
  const stage4Ids = ['t3-2', 't3-4', 't3-5', 't3-6'];
  const stage4Lessons = [
    ...stage4Ids
      .map((id) => get(id))
      .filter((l): l is Lesson => l !== null),
    KANJI_VERBS_LESSON,
  ].map((lesson, idx) => cloneWithCode(lesson, `4.${idx + 1}`));

  // Tahap 5: Ekspansi Kosakata JLPT N5 (425 kata tematik tambahan — semua tetap utuh)
  const stage5Source = raw.stages.find((s) => s.id === 'stage-6');
  const stage5Lessons = (stage5Source?.lessons ?? []).map((lesson, idx) =>
    cloneWithCode(lesson, `5.${idx + 1}`)
  );

  const stages: Stage[] = [
    {
      id: 'stage-1',
      stageNumber: 1,
      title: 'Sistem Aksara Lengkap (Hiragana & Katakana)',
      shortTitle: 'Aksara',
      description:
        'Pelajari Hiragana Gojuon per 5 huruf, Dakuten, Handakuten, Yōon, Sokuon, Katakana lengkap, tanda bunyi panjang ー, serta catatan cara membaca partikel (は→wa, へ→e, を→o, vokal panjang & vokal mati).',
      targetSummary: `${stage1Lessons.length} pelajaran · Hiragana & Katakana`,
      lessons: stage1Lessons,
    },
    {
      id: 'stage-2',
      stageNumber: 2,
      title: 'Salam Harian (Aisatsu), Angka, Waktu & Kalender',
      shortTitle: 'Aisatsu & Waktu',
      description:
        'Pelajari etika sapaan sehari-hari, perkenalan pertama, angka, hitungan jam, hari, bulan, dan tanggal sebelum merangkai pola kalimat.',
      targetSummary: `${stage2Lessons.length} pelajaran · Komunikasi dasar`,
      lessons: stage2Lessons,
    },
    {
      id: 'stage-3',
      stageNumber: 3,
      title: 'Pola Kalimat & Tata Bahasa Berjenjang (Minna Bab 1–25)',
      shortTitle: 'Tata Bahasa',
      description:
        'Setiap pelajaran mengikuti 5 langkah bertahap: Kosakata → Materi Inti → Contoh Dialog → Latihan (A/B/C) → Evaluasi Akhir (≥80%).',
      targetSummary: `${stage3Lessons.length} pelajaran · Siklus 5 langkah`,
      lessons: stage3Lessons,
    },
    {
      id: 'stage-4',
      stageNumber: 4,
      title: 'Kanji Dasar N5',
      shortTitle: 'Kanji N5',
      description:
        'Pengenalan lengkap 103 Kanji dasar standar JLPT N5 per tema (angka, waktu, keluarga, tubuh, arah, tempat, alam, warna, dan kata kerja harian) dengan contoh kata dan audio.',
      targetSummary: `${stage4Lessons.length} pelajaran · 103 Kanji resmi N5`,
      lessons: stage4Lessons,
    },
    {
      id: 'stage-5',
      stageNumber: 5,
      title: 'Ekspansi Kosakata JLPT N5',
      shortTitle: 'Ekspansi N5',
      description:
        '17 paket tematik tambahan (425 kata baru) yang melengkapi Bank Kosakata N5 hingga 820+ kata lengkap dengan Flashcard dan kuis.',
      targetSummary: `${stage5Lessons.length} paket · 425 kata tambahan`,
      lessons: stage5Lessons,
    },
  ];

  return {
    ...raw,
    stages,
  };
}

export function isFiveStepLesson(lesson: Lesson): boolean {
  return Boolean(lesson.textbook?.isFiveStepGrammar);
}
