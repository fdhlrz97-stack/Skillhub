import { useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Check,
  Clock,
  FileSpreadsheet,
  Globe2,
  Plus,
  Table2,
} from 'lucide-react';
import type { ActiveLanguage } from '../types/curriculum';

interface LanguageSlotViewProps {
  mode: Exclude<ActiveLanguage, 'ja'>;
  onBackToJapanese: () => void;
  onSelectSubject: (subject: ActiveLanguage) => void;
}

const EXCEL_SYLLABUS = [
  {
    code: 'EX-1',
    title: 'Dasar & Pengelolaan Tabel',
    description:
      'Navigasi worksheet, tipe data, format sel angka/tanggal, Table (Ctrl+T), serta Sort & Filter cepat.',
    topics: 'Cell Reference · Formatting · Sort & Filter',
  },
  {
    code: 'EX-2',
    title: 'Rumus Hitung Dasar',
    description:
      'Rumus dasar yang sering dipakai untuk merekap laporan keuangan, penjualan, dan data kerja sehari-hari.',
    topics: 'SUM · AVERAGE · COUNT · COUNTA · MIN / MAX',
  },
  {
    code: 'EX-3',
    title: 'Logika IF & Percabangan',
    description:
      'Pengambilan keputusan otomatis dengan kondisi tunggal maupun bertingkat untuk evaluasi target.',
    topics: 'IF · IFS · AND / OR · COUNTIF · SUMIF',
  },
  {
    code: 'EX-4',
    title: 'VLOOKUP & XLOOKUP',
    description:
      'Menggabungkan dua tabel data secara dinamis dengan pencarian kunci akurat dan penanganan error.',
    topics: 'VLOOKUP · XLOOKUP · INDEX/MATCH · IFERROR',
  },
  {
    code: 'EX-5',
    title: 'Pengolahan Data & Ringkasan',
    description:
      'Membersihkan data teks, membuat PivotTable, dan menyajikan grafik ringkas yang siap dipresentasikan.',
    topics: 'PivotTable · TRIM/LEFT/RIGHT · Charts · Data Validation',
  },
];

const OTHER_LANGUAGES = [
  {
    id: 'en',
    code: 'EN',
    name: 'Bahasa Inggris',
    target: 'Dasar hingga CEFR A2–B1',
    description:
      'Kosakata harian, tenses praktis, listening aksen internasional, dan latihan percakapan kerja.',
  },
  {
    id: 'de',
    code: 'DE',
    name: 'Bahasa Jerman',
    target: 'Aksara & Pelafalan hingga Goethe A1',
    description:
      'Artikel der/die/das, konjugasi kata kerja dasar, dialog sehari-hari, dan flashcard audio.',
  },
  {
    id: 'ko',
    code: 'KO',
    name: 'Bahasa Korea',
    target: 'Hangul hingga TOPIK 1',
    description:
      'Membaca Hangul dari nol, kosakata harian, pola kalimat sopan, dan latihan mendengar.',
  },
];

export function LanguageSlotView({
  mode,
  onBackToJapanese,
  onSelectSubject,
}: LanguageSlotViewProps) {
  const [interestedIds, setInterestedIds] = useState<string[]>([]);

  const toggleInterest = (id: string) => {
    setInterestedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  if (mode === 'excel') {
    const marked = interestedIds.includes('excel');
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#059669] flex items-center gap-1.5">
            <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
            <span>Bidang Belajar · Siap Diisi Modul Interaktif</span>
          </p>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#0F172A]">
            Microsoft Excel — Kerangka Silabus Praktis
          </h1>
          <p className="text-sm text-[#475569] max-w-2xl leading-relaxed">
            Slot ini sudah disiapkan di dalam <strong className="text-[#0F172A]">MySkillHub</strong> mengikuti pola belajar bertahap yang sama: materi ringkas, latihan studi kasus, dan evaluasi mandiri.
          </p>
        </div>

        <div className="space-y-3">
          {EXCEL_SYLLABUS.map((mod) => (
            <div
              key={mod.code}
              className="bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs tabular-nums">
                  <span className="font-bold text-[#059669]">{mod.code}</span>
                  <span className="text-[#94A3B8]">·</span>
                  <span className="text-[#64748B]">{mod.topics}</span>
                </div>
                <h2 className="font-display text-base font-bold text-[#0F172A]">{mod.title}</h2>
                <p className="text-xs text-[#475569] leading-relaxed max-w-2xl">
                  {mod.description}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] whitespace-nowrap shrink-0">
                <Table2 className="w-4 h-4 text-[#10B981]" aria-hidden="true" />
                <span>Siap diisi</span>
              </span>
            </div>
          ))}
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <h2 className="font-display text-base font-bold text-[#0F172A]">
              Tandai prioritas modul berikutnya
            </h2>
            <p className="text-xs text-[#475569]">
              Sementara itu, seluruh progres Bahasa Jepang (JLPT N5) Anda tetap aktif dan aman.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => toggleInterest('excel')}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-xl border transition-colors cursor-pointer min-h-[42px] ${
                marked
                  ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                  : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A] hover:bg-[#F1F5F9]'
              }`}
            >
              {marked ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Bell className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{marked ? 'Diprioritaskan' : 'Prioritaskan Excel'}</span>
            </button>
            <button
              type="button"
              onClick={onBackToJapanese}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-[#2563EB] hover:bg-[#1D4ED8] border-b-[3px] border-[#1E40AF] rounded-xl cursor-pointer min-h-[42px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kembali ke Bahasa Jepang</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-[#2563EB] flex items-center gap-1.5">
          {mode === 'add' ? <Plus className="w-3.5 h-3.5" aria-hidden="true" /> : <Globe2 className="w-3.5 h-3.5" aria-hidden="true" />}
          <span>{mode === 'add' ? 'Tambah Bidang Belajar' : 'Slot Bahasa Asing'}</span>
        </p>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#0F172A]">
          {mode === 'add' ? 'Tambah Bidang Belajar Baru' : 'Bahasa Asing Lainnya — Siap Diisi'}
        </h1>
        <p className="text-sm text-[#475569] max-w-2xl leading-relaxed">
          <strong className="text-[#0F172A]">MySkillHub</strong> dirancang modular agar Anda bisa menambahkan bahasa asing baru (Jerman, Inggris, Korea, Mandarin, dll.) maupun keterampilan praktis lainnya kapan saja. Saat ini <strong className="text-[#0F172A]">Bahasa Jepang (JLPT N5)</strong> aktif penuh dengan 57 bab, 823 kosakata, Referensi Cepat 6 tab, dan Simulasi Ujian N5.
        </p>
      </div>

      {mode === 'add' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => onSelectSubject('excel')}
            className="text-left bg-white border border-[#E2E8F0] hover:border-[#10B981] rounded-2xl p-5 space-y-1.5 cursor-pointer transition-colors"
          >
            <p className="text-xs font-bold text-[#059669]">Keterampilan Kerja</p>
            <h2 className="font-display text-base font-bold text-[#0F172A]">Microsoft Excel</h2>
            <p className="text-xs text-[#475569]">
              Kerangka 5 modul siap diisi: Dasar & Tabel, Rumus Hitung, IF, VLOOKUP/XLOOKUP, Pengolahan Data.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onSelectSubject('other')}
            className="text-left bg-white border border-[#E2E8F0] hover:border-[#2563EB] rounded-2xl p-5 space-y-1.5 cursor-pointer transition-colors"
          >
            <p className="text-xs font-bold text-[#2563EB]">Multi-Bahasa</p>
            <h2 className="font-display text-base font-bold text-[#0F172A]">Bahasa Asing Lainnya</h2>
            <p className="text-xs text-[#475569]">
              Slot fleksibel untuk Bahasa Inggris, Jerman, Korea, atau bahasa lain dengan struktur serupa.
            </p>
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {OTHER_LANGUAGES.map((lang) => {
          const isMarked = interestedIds.includes(lang.id);
          return (
            <div
              key={lang.id}
              className="bg-white rounded-2xl border border-[#E2E8F0] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-display font-extrabold text-sm text-[#1E40AF]">
                    {lang.code}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#64748B]">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    Siap diisi
                  </span>
                </div>
                <h2 className="font-display text-lg font-bold text-[#0F172A]">{lang.name}</h2>
                <p className="text-xs font-medium text-[#475569]">{lang.target}</p>
                <p className="text-xs text-[#64748B] leading-relaxed">{lang.description}</p>
              </div>

              <button
                type="button"
                onClick={() => toggleInterest(lang.id)}
                className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer min-h-[40px] ${
                  isMarked
                    ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] hover:border-[#CBD5E1]'
                }`}
              >
                {isMarked ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Masuk Daftar Minat</span>
                  </>
                ) : (
                  <>
                    <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Saya Tertarik</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-bold text-[#0F172A]">
            Lanjutkan belajar Bahasa Jepang sekarang
          </h2>
          <p className="text-xs text-[#475569] mt-0.5">
            Progres Anda di seluruh tahap, 823 kosakata, Referensi Cepat, dan Simulasi Ujian N5 tersimpan aman di perangkat ini.
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToJapanese}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[#2563EB] hover:bg-[#1D4ED8] border-b-[3px] border-[#1E40AF] rounded-xl cursor-pointer whitespace-nowrap shrink-0 min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Bahasa Jepang</span>
        </button>
      </div>
    </div>
  );
}
