import { useMemo, useState } from 'react';
import { BookMarked, Search, Volume2 } from 'lucide-react';
import type { CoreItem, CurriculumData } from '../types/curriculum';
import {
  ADJ_CONJUGATION_ROWS,
  BASIC_NUMBERS,
  DATES_REF,
  DAYS_OF_WEEK_REF,
  HIRAGANA_DAKUTEN,
  HIRAGANA_GOJUON,
  HIRAGANA_HANDAKUTEN,
  HIRAGANA_SOKUON_EXAMPLES,
  HIRAGANA_YOON,
  HOURS_REF,
  KATAKANA_CHOON_EXAMPLES,
  KATAKANA_DAKUTEN,
  KATAKANA_GOJUON,
  KATAKANA_HANDAKUTEN,
  KATAKANA_YOON,
  MINUTES_REF,
  MONTHS_REF,
  PARTICLE_N5_REF,
  VERB_CONJUGATION_ROWS,
  VERB_GROUP_CARDS,
  VERB_RULE_NOTES,
  type KanaCell,
  type KanaRow,
  type RefItem,
} from '../data/referenceData';
import { speakJapanese } from '../utils/audio';
import { formatKanjiReading, KANJI_GUIDE_BANNER, KANJI_TIPS } from '../utils/kanjiDisplay';

interface QuickReferenceViewProps {
  curriculum: CurriculumData;
}

type RefTab = 'hiragana' | 'katakana' | 'kanji' | 'numbers' | 'conjugation' | 'particles';

interface KanjiRefEntry extends CoreItem {
  lessonCode: string;
  lessonTitle: string;
}

const TABS: Array<{ id: RefTab; label: string }> = [
  { id: 'hiragana', label: 'Hiragana' },
  { id: 'katakana', label: 'Katakana' },
  { id: 'kanji', label: 'Kanji N5' },
  { id: 'numbers', label: 'Angka & Waktu' },
  { id: 'conjugation', label: 'Perubahan Kata' },
  { id: 'particles', label: 'Daftar Partikel' },
];

export function QuickReferenceView({ curriculum }: QuickReferenceViewProps) {
  const [tab, setTab] = useState<RefTab>('hiragana');
  const [selectedKana, setSelectedKana] = useState<KanaCell | null>(null);
  const [kanjiQuery, setKanjiQuery] = useState('');
  const [audioNotice, setAudioNotice] = useState<string | null>(null);

  const playAudio = (text: string) => {
    setAudioNotice(null);
    speakJapanese(text, {
      rate: 0.92,
      onError: (msg) => setAudioNotice(msg),
    });
  };

  // Extract all unique Kanji N5 items directly from the curriculum
  const kanjiList = useMemo<KanjiRefEntry[]>(() => {
    const seen = new Set<string>();
    const list: KanjiRefEntry[] = [];
    for (const stage of curriculum.stages) {
      for (const lesson of stage.lessons) {
        for (const item of lesson.core_items) {
          if (item.type === 'kanji' && !seen.has(item.character)) {
            seen.add(item.character);
            list.push({
              ...item,
              lessonCode: lesson.code,
              lessonTitle: lesson.title,
            });
          }
        }
      }
    }
    return list;
  }, [curriculum]);

  const filteredKanji = useMemo(() => {
    const q = kanjiQuery.trim().toLowerCase();
    if (!q) return kanjiList;
    return kanjiList.filter(
      (k) =>
        k.character.includes(q) ||
        (k.meaning ?? '').toLowerCase().includes(q) ||
        (k.onyomi ?? '').toLowerCase().includes(q) ||
        (k.kunyomi ?? '').toLowerCase().includes(q) ||
        (k.exampleJa ?? '').includes(q) ||
        (k.exampleRomaji ?? '').toLowerCase().includes(q) ||
        (k.examples ?? []).some(
          (ex) =>
            ex.ja.includes(q) ||
            ex.reading.includes(q) ||
            ex.romaji.toLowerCase().includes(q) ||
            ex.meaning.toLowerCase().includes(q)
        )
    );
  }, [kanjiList, kanjiQuery]);

  const renderKanaMatrix = (
    title: string,
    subtitle: string,
    rows: KanaRow[],
    cols: number
  ) => (
    <section className="bg-white border border-[#E2E8F0] rounded-2xl p-4 sm:p-5 space-y-3.5">
      <div>
        <h2 className="font-display text-base font-bold text-[#0F172A]">{title}</h2>
        <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>
      </div>

      <div className="space-y-2">
        {rows.map((row) => (
          <div
            key={row.label}
            className="grid items-center gap-2"
            style={{
              gridTemplateColumns: `48px repeat(${cols}, minmax(0, 1fr))`,
            }}
          >
            <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wide text-center">
              {row.label}
            </span>
            {row.cells.map((c, idx) =>
              c ? (
                <button
                  key={c.char}
                  type="button"
                  onClick={() => {
                    setSelectedKana(c);
                    playAudio(c.audioText);
                  }}
                  aria-label={`Putar pelafalan ${c.char} (${c.romaji})`}
                  className={`group rounded-xl border px-1.5 py-2.5 flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer min-h-[68px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40 ${
                    selectedKana?.char === c.char
                      ? 'bg-[#EFF6FF] border-[#2563EB] text-[#1E3A8A]'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#93C5FD] hover:bg-[#EFF6FF]/60 text-[#0F172A]'
                  }`}
                >
                  <span className="font-jp text-xl sm:text-2xl font-bold leading-none">
                    {c.char}
                  </span>
                  <span className="text-[10px] sm:text-[11px] font-medium text-[#475569] group-hover:text-[#1E40AF] truncate max-w-full">
                    {c.romaji}
                  </span>
                </button>
              ) : (
                <div key={`${row.label}-empty-${idx}`} className="min-h-[68px]" aria-hidden="true" />
              )
            )}
          </div>
        ))}
      </div>
    </section>
  );

  const renderRefGrid = (title: string, subtitle: string, items: RefItem[]) => (
    <section className="bg-white border border-[#E2E8F0] rounded-2xl p-4 sm:p-5 space-y-3.5">
      <div>
        <h2 className="font-display text-base font-bold text-[#0F172A]">{title}</h2>
        <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
        {items.map((item) => (
          <button
            key={`${title}-${item.key}`}
            type="button"
            onClick={() => playAudio(item.reading.split(' / ')[0])}
            className={`text-left p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-1.5 min-h-[78px] ${
              item.irregular
                ? 'bg-[#FFFBEB] border-[#FCD34D] hover:border-[#D97706]'
                : 'bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#93C5FD] hover:bg-[#EFF6FF]/50'
            }`}
          >
            <div className="flex items-start justify-between gap-1">
              <span className="text-[11px] font-bold text-[#64748B] tabular-nums">{item.key}</span>
              <Volume2 className="w-3.5 h-3.5 text-[#64748B] shrink-0" aria-hidden="true" />
            </div>
            <div>
              <p className="font-jp text-base font-bold text-[#0F172A] leading-tight">{item.ja}</p>
              <p className="font-jp text-[11px] text-[#1E40AF] leading-snug mt-0.5">
                {item.reading}
              </p>
              <p className="text-[11px] text-[#475569] leading-snug">{item.romaji}</p>
              {item.note && (
                <p className="text-[10px] font-medium text-[#B45309] mt-0.5">{item.note}</p>
              )}
            </div>
          </button>
        ))}
      </div>
    </section>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <header className="space-y-1.5">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB]">
          <BookMarked className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Buku Saku Digital · Selalu Terbuka</span>
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
          Referensi Cepat Bahasa Jepang
        </h1>
        <p className="text-sm text-[#475569] max-w-2xl">
          Ringkasan interaktif untuk huruf, Kanji N5, angka, waktu, perubahan kata, hingga partikel. Klik setiap item untuk mendengar pelafalan bahasa Jepang.
        </p>
      </header>

      {/* 5 Interactive Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-[#E2E8F0]/70 rounded-xl overflow-x-auto">
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setSelectedKana(null);
              }}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                active
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {t.label}
              {t.id === 'kanji' ? ` (${kanjiList.length})` : ''}
            </button>
          );
        })}
      </div>

      {audioNotice && (
        <div className="p-3 bg-[#FFFBEB] border border-[#FCD34D] rounded-xl flex items-center justify-between gap-2 text-xs text-[#92400E]">
          <span>{audioNotice}</span>
          <button
            type="button"
            onClick={() => setAudioNotice(null)}
            className="font-semibold underline cursor-pointer shrink-0"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Selected Kana Audio Readout */}
      {(tab === 'hiragana' || tab === 'katakana') && selectedKana && (
        <div className="bg-white border border-[#93C5FD] rounded-xl px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <span className="font-jp text-3xl font-bold text-[#1E3A8A] leading-none">
              {selectedKana.char}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#0F172A]">{selectedKana.romaji}</p>
              <p className="text-xs text-[#475569]">
                {selectedKana.tip ?? 'Klik tombol Putar untuk mendengar pelafalannya.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => playAudio(selectedKana.audioText)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1E40AF] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg cursor-pointer whitespace-nowrap shrink-0 min-h-[36px]"
          >
            <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Putar</span>
          </button>
        </div>
      )}

      {/* TAB 1: HIRAGANA */}
      {tab === 'hiragana' && (
        <div className="space-y-5">
          {renderKanaMatrix(
            'Gojuon Dasar (Hiragana)',
            '46 huruf dasar bahasa Jepang. Klik kotak mana pun untuk mendengar bunyinya.',
            HIRAGANA_GOJUON,
            5
          )}
          {renderKanaMatrix(
            'Dakuten (゛)',
            'Tanda dua garis kecil mengubah bunyi k→g, s→z, t→d, dan h→b.',
            HIRAGANA_DAKUTEN,
            5
          )}
          {renderKanaMatrix(
            'Handakuten (゜)',
            'Lingkaran kecil mengubah baris h menjadi bunyi p.',
            HIRAGANA_HANDAKUTEN,
            5
          )}
          {renderKanaMatrix(
            'Yōon (Gabungan Huruf Kecil ゃ・ゅ・ょ)',
            'Diucapkan dalam 1 ketukan penuh sebagai satu suku kata gabungan.',
            HIRAGANA_YOON,
            3
          )}

          {/* Sokuon (っ kecil) */}
          <section className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-2xl p-4 sm:p-5 space-y-3.5">
            <div>
              <h2 className="font-display text-base font-bold text-[#0F172A]">
                Sokuon (っ Kecil · Konsonan Ganda)
              </h2>
              <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">
                Huruf <strong>っ</strong> kecil tidak dibaca "tsu", melainkan memberi jeda 1 ketukan dan menggandakan konsonan huruf berikutnya (k, s, t, p). Klik contoh kata di bawah untuk mendengar jedanya.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {HIRAGANA_SOKUON_EXAMPLES.map((ex) => (
                <button
                  key={ex.word}
                  type="button"
                  onClick={() => playAudio(ex.word)}
                  className="text-left bg-white border border-[#DBEAFE] hover:border-[#2563EB] rounded-xl p-3 space-y-1 cursor-pointer transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-jp text-lg font-bold text-[#0F172A]">{ex.word}</span>
                    <Volume2 className="w-3.5 h-3.5 text-[#2563EB] shrink-0" aria-hidden="true" />
                  </div>
                  <p className="text-xs font-semibold text-[#1E40AF]">
                    {ex.romaji} · {ex.meaning}
                  </p>
                  <p className="text-[11px] text-[#64748B]">{ex.note}</p>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: KATAKANA */}
      {tab === 'katakana' && (
        <div className="space-y-5">
          {renderKanaMatrix(
            'Gojuon Dasar (Katakana)',
            'Digunakan terutama untuk kata serapan asing, nama negara, dan penekanan kata.',
            KATAKANA_GOJUON,
            5
          )}
          {renderKanaMatrix(
            'Dakuten (゛)',
            'Varian bunyi bersuara ガ・ザ・ダ・バ.',
            KATAKANA_DAKUTEN,
            5
          )}
          {renderKanaMatrix(
            'Handakuten (゜)',
            'Varian bunyi letup パ・ピ・プ・ペ・ポ.',
            KATAKANA_HANDAKUTEN,
            5
          )}
          {renderKanaMatrix(
            'Yōon (Gabungan Huruf Kecil ャ・ュ・ョ)',
            'Kombinasi huruf vokal i dengan ャ/ュ/ョ kecil dalam 1 ketukan.',
            KATAKANA_YOON,
            3
          )}

          {/* Long Vowel Rule (Chōon ー) */}
          <section className="bg-[#FFFBEB] border border-[#FCD34D] rounded-2xl p-4 sm:p-5 space-y-3.5">
            <div>
              <h2 className="font-display text-base font-bold text-[#0F172A]">
                Aturan Tanda Bunyi Panjang (ー / Chōon)
              </h2>
              <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">
                Pada Katakana, tanda strip panjang <strong>ー</strong> selalu memperpanjang vokal huruf sebelumnya satu ketukan penuh. Perhatikan tanda ini karena dapat mengubah arti kata.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {KATAKANA_CHOON_EXAMPLES.map((ex) => (
                <button
                  key={ex.word}
                  type="button"
                  onClick={() => playAudio(ex.word)}
                  className="text-left bg-white border border-[#FDE68A] hover:border-[#D97706] rounded-xl p-3 space-y-1 cursor-pointer transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-jp text-lg font-bold text-[#0F172A]">{ex.word}</span>
                    <Volume2 className="w-3.5 h-3.5 text-[#B45309] shrink-0" aria-hidden="true" />
                  </div>
                  <p className="text-xs font-semibold text-[#1E40AF]">
                    {ex.romaji} · {ex.meaning}
                  </p>
                  <p className="text-[11px] text-[#64748B]">{ex.note}</p>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: KANJI N5 */}
      {tab === 'kanji' && (
        <div className="space-y-4">
          <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-4 text-xs sm:text-sm text-[#1E3A8A] leading-relaxed">
            {KANJI_GUIDE_BANNER}
          </div>

          <div className="relative">
            <Search
              className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={kanjiQuery}
              onChange={(e) => setKanjiQuery(e.target.value)}
              placeholder="Cari Kanji, arti Indonesia, bacaan On'yomi / Kun'yomi, atau contoh kata..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#CBD5E1] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 rounded-xl text-sm text-[#0F172A] outline-none"
            />
          </div>

          <p className="text-xs text-[#64748B] tabular-nums">
            Menampilkan {filteredKanji.length} dari {kanjiList.length} Kanji dasar N5 yang ada di kurikulum.
          </p>

          {filteredKanji.length === 0 ? (
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 text-center text-sm text-[#64748B]">
              Tidak ada Kanji yang cocok dengan pencarian “{kanjiQuery}”.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredKanji.map((k) => {
                const tip = KANJI_TIPS[k.character];
                return (
                  <div
                    key={k.id}
                    className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-start gap-3 min-w-0">
                          <button
                            type="button"
                            onClick={() => playAudio(k.audioText)}
                            aria-label={`Putar pelafalan Kanji ${k.character}`}
                            className="w-14 h-14 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#2563EB] hover:bg-[#EFF6FF] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                          >
                            <span className="font-jp text-3xl font-bold text-[#0F172A]">
                              {k.character}
                            </span>
                          </button>
                          <div className="min-w-0 space-y-0.5">
                            <h3 className="font-display text-sm font-bold text-[#0F172A]">
                              {k.meaning}
                            </h3>
                            <p className="text-[11px] text-[#475569] leading-snug">
                              On: <span className="font-medium text-[#0F172A]">{formatKanjiReading(k.onyomi)}</span>
                            </p>
                            <p className="text-[11px] text-[#475569] leading-snug">
                              Kun: <span className="font-medium text-[#0F172A]">{formatKanjiReading(k.kunyomi)}</span>
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => playAudio(k.audioText)}
                          aria-label={`Dengar contoh ${k.character}`}
                          className="p-2 text-[#64748B] hover:text-[#2563EB] hover:bg-[#EFF6FF] rounded-lg cursor-pointer shrink-0"
                        >
                          <Volume2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      {tip && (
                        <p className="text-[11px] text-[#334155] leading-relaxed bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-2.5 py-2">
                          {tip}
                        </p>
                      )}
                    </div>

                  {k.examples && k.examples.length > 0 ? (
                    <div className="pt-2.5 border-t border-[#F1F5F9] space-y-2 text-xs">
                      {k.examples.map((ex, idx) => (
                        <div key={idx} className="flex items-start justify-between gap-2">
                          <div className="min-w-0 leading-relaxed">
                            <span className="font-jp font-semibold text-[#0F172A] mr-1.5">
                              {ex.ja}
                            </span>
                            <span className="font-jp text-[11px] text-[#1E40AF]">
                              {ex.reading}
                            </span>
                            <span className="text-[11px] text-[#64748B]"> ({ex.romaji})</span>
                            {ex.readingType && (
                              <span
                                className={`ml-1 text-[10px] font-bold ${
                                  ex.readingType === 'Kun' ? 'text-[#047857]' : 'text-[#B45309]'
                                }`}
                              >
                                [{ex.readingType}]
                              </span>
                            )}
                            <span className="text-[11px] text-[#475569]"> - {ex.meaning}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => playAudio(ex.audioText)}
                            aria-label={`Putar kata ${ex.ja}`}
                            className="p-1 text-[#64748B] hover:text-[#2563EB] hover:bg-[#EFF6FF] rounded-md cursor-pointer shrink-0"
                          >
                            <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                      <p className="text-[10px] text-[#94A3B8] tabular-nums text-right">
                        Pelajaran {k.lessonCode}
                      </p>
                    </div>
                  ) : (
                    k.exampleJa && (
                      <div className="pt-2.5 border-t border-[#F1F5F9] text-xs">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-jp font-semibold text-[#0F172A]">
                            {k.exampleJa}
                          </span>
                          <span className="text-[10px] text-[#94A3B8] tabular-nums shrink-0">
                            Pelajaran {k.lessonCode}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#1E40AF]">
                          {k.exampleReading} ({k.exampleRomaji})
                        </p>
                        <p className="text-[11px] text-[#64748B]">{k.exampleMeaning}</p>
                      </div>
                    )
                  )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: ANGKA & WAKTU */}
      {tab === 'numbers' && (
        <div className="space-y-5">
          <div className="p-3.5 bg-[#FFFBEB] border border-[#FCD34D] rounded-xl text-xs text-[#92400E]">
            Kotak berwarna kuning menandakan <strong>pengecualian bunyi</strong> yang perlu diingat karena sering muncul pada latihan mendengarkan (Choukai) JLPT N5.
          </div>
          {renderRefGrid(
            'Angka Dasar (0 s.d. 100.000)',
            'Perhatikan satuan baru 万 (man = 10.000) serta perubahan bunyi pada 300, 600, 800, 3.000, dan 8.000.',
            BASIC_NUMBERS
          )}
          {renderRefGrid(
            'Jam (1–12時)',
            'Tiga pengecualian utama: 4時 (yoji), 7時 (shichiji), dan 9時 (kuji).',
            HOURS_REF
          )}
          {renderRefGrid(
            'Menit (分 · fun / pun)',
            'Beberapa angka berubah menjadi -pun atau memakai konsonan ganda っ.',
            MINUTES_REF
          )}
          {renderRefGrid(
            'Nama Hari (Senin–Minggu)',
            'Semua nama hari diakhiri 曜日 (yōbi).',
            DAYS_OF_WEEK_REF
          )}
          {renderRefGrid(
            'Nama Bulan (Januari–Desember)',
            'Perhatikan April (shigatsu), Juli (shichigatsu), dan September (kugatsu).',
            MONTHS_REF
          )}
          {renderRefGrid(
            'Tanggal (1–31)',
            'Tanggal 1–10, 14, 20 (hatsuka), dan 24 memiliki cara baca khusus.',
            DATES_REF
          )}
        </div>
      )}

      {/* TAB 5: PERUBAHAN KATA (KONJUGASI) */}
      {tab === 'conjugation' && (
        <div className="space-y-5">
          {/* Verb Group Classification */}
          <section className="space-y-3">
            <div>
              <h2 className="font-display text-base font-bold text-[#0F172A]">
                Pembagian 3 Golongan Kata Kerja (Dōshi)
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Kenali golongannya terlebih dahulu agar perubahan ke bentuk kamus, -te, -nai, dan -ta menjadi mudah.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {VERB_GROUP_CARDS.map((card) => (
                <div
                  key={card.group}
                  className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-2"
                >
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#1E3A8A]">{card.group}</h3>
                    <p className="text-[11px] font-semibold text-[#475569]">{card.label}</p>
                  </div>
                  <p className="text-xs text-[#475569] leading-relaxed">{card.identification}</p>
                  <p className="text-xs text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-2 leading-relaxed">
                    {card.formula}
                  </p>
                  <p className="font-jp text-xs text-[#64748B]">Contoh: {card.examples}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Verb Matrix */}
          <section className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-[#E2E8F0]">
              <h2 className="font-display text-base font-bold text-[#0F172A]">
                Matriks Perubahan Kata Kerja (Dōshi)
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Klik bentuk kata mana pun pada tabel untuk mendengar pelafalannya.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm min-w-[680px]">
                <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] uppercase tracking-wide text-[#64748B]">
                  <tr>
                    <th className="py-3 px-4 font-bold">Golongan / Arti</th>
                    <th className="py-3 px-3 font-bold">Sopan (-masu)</th>
                    <th className="py-3 px-3 font-bold">Kamus</th>
                    <th className="py-3 px-3 font-bold">Bentuk -te</th>
                    <th className="py-3 px-3 font-bold">Bentuk -nai</th>
                    <th className="py-3 px-3 font-bold">Bentuk -ta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {VERB_CONJUGATION_ROWS.map((row) => (
                    <tr key={row.masu} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#0F172A] text-xs">{row.meaning}</p>
                        <p className="text-[11px] text-[#64748B]">{row.group}</p>
                      </td>
                      {[row.masu, row.dict, row.te, row.nai, row.ta].map((form, idx) => (
                        <td key={idx} className="py-2.5 px-3">
                          <button
                            type="button"
                            onClick={() => playAudio(form)}
                            className="font-jp font-semibold text-[#1E3A8A] hover:text-[#2563EB] hover:underline cursor-pointer whitespace-nowrap"
                          >
                            {form}
                          </button>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Concise Rule Cheat Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {VERB_RULE_NOTES.map((note) => (
              <div
                key={note.title}
                className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-4 space-y-1.5"
              >
                <h3 className="text-xs font-bold text-[#1E40AF]">{note.title}</h3>
                <p className="text-xs text-[#334155] leading-relaxed">{note.body}</p>
              </div>
            ))}
          </div>

          {/* Adjective Matrix */}
          <section className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-[#E2E8F0]">
              <h2 className="font-display text-base font-bold text-[#0F172A]">
                Matriks Perubahan Kata Sifat (-i & -na)
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Bentuk sopan positif, negatif, lampau, dan lampau negatif. Klik kata untuk mendengar audio.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm min-w-[680px]">
                <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] uppercase tracking-wide text-[#64748B]">
                  <tr>
                    <th className="py-3 px-4 font-bold">Jenis / Arti</th>
                    <th className="py-3 px-3 font-bold">Positif</th>
                    <th className="py-3 px-3 font-bold">Negatif</th>
                    <th className="py-3 px-3 font-bold">Lampau</th>
                    <th className="py-3 px-3 font-bold">Lampau Negatif</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {ADJ_CONJUGATION_ROWS.map((row) => (
                    <tr key={row.base} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 px-4">
                        <p className="font-jp font-bold text-[#0F172A] text-sm">
                          {row.base}{' '}
                          <span className="font-sans text-xs font-normal text-[#64748B]">
                            ({row.meaning})
                          </span>
                        </p>
                        <p className="text-[11px] text-[#64748B]">{row.type}</p>
                      </td>
                      {[row.positive, row.negative, row.past, row.pastNegative].map((form, idx) => (
                        <td key={idx} className="py-2.5 px-3">
                          <button
                            type="button"
                            onClick={() => playAudio(form)}
                            className="font-jp font-semibold text-[#1E3A8A] hover:text-[#2563EB] hover:underline cursor-pointer whitespace-nowrap"
                          >
                            {form}
                          </button>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 6: DAFTAR PARTIKEL N5 */}
      {tab === 'particles' && (
        <section className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#E2E8F0]">
            <h2 className="font-display text-base font-bold text-[#0F172A]">
              Daftar 15 Partikel Dasar JLPT N5
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Fungsi utama dalam bahasa Indonesia yang ringkas beserta contoh kalimat. Klik tombol audio untuk mendengar pelafalannya.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm min-w-[680px]">
              <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] uppercase tracking-wide text-[#64748B]">
                <tr>
                  <th className="py-3 px-4 font-bold w-24">Partikel</th>
                  <th className="py-3 px-4 font-bold">Fungsi Utama</th>
                  <th className="py-3 px-4 font-bold w-[310px]">Contoh Kalimat & Audio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {PARTICLE_N5_REF.map((row) => (
                  <tr key={row.particle} className="hover:bg-[#F8FAFC] align-top">
                    <td className="py-3.5 px-4">
                      <span className="font-jp text-2xl font-bold text-[#1E3A8A] leading-none block">
                        {row.particle}
                      </span>
                      <span className="text-[11px] font-medium text-[#64748B] mt-1 block">
                        ({row.readAs})
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#334155] leading-relaxed">
                      {row.functionText}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="space-y-0.5 min-w-0">
                          <p className="font-jp text-sm font-semibold text-[#0F172A]">
                            {row.exampleJa}
                          </p>
                          <p className="text-[11px] text-[#1E40AF]">{row.exampleRomaji}</p>
                          <p className="text-[11px] text-[#64748B]">{row.exampleMeaning}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => playAudio(row.audioText)}
                          aria-label={`Putar contoh partikel ${row.particle}`}
                          className="p-2 text-[#1E40AF] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg cursor-pointer shrink-0"
                        >
                          <Volume2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
