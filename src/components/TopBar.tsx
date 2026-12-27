import { BookCheck, Flame, Menu, Plus, Zap } from 'lucide-react';
import type { ActiveLanguage } from '../types/curriculum';

interface TopBarProps {
  activeLanguage: ActiveLanguage;
  streakDays: number;
  xp: number;
  memorizedCount: number;
  totalVocabCount: number;
  onSelectLanguage: (lang: ActiveLanguage) => void;
  onOpenMobileMenu: () => void;
}

export function TopBar({
  activeLanguage,
  streakDays,
  xp,
  memorizedCount,
  totalVocabCount,
  onSelectLanguage,
  onOpenMobileMenu,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur border-b border-[#E2E8F0]">
      <div className="h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Left: Mobile Trigger + Language Switcher */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Buka menu navigasi"
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#0F172A] hover:bg-[#F1F5F9] transition-colors shrink-0 cursor-pointer"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>

          <div
            role="tablist"
            aria-label="Pemilih bidang belajar utama"
            className="flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-xl overflow-x-auto max-w-full"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeLanguage === 'ja'}
              onClick={() => onSelectLanguage('ja')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] ${
                activeLanguage === 'ja'
                  ? 'bg-white text-[#1E40AF] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              Bahasa Jepang
              <span className="hidden sm:inline font-normal text-[#059669]"> · Aktif</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeLanguage === 'excel'}
              onClick={() => onSelectLanguage('excel')}
              className={`hidden sm:inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] ${
                activeLanguage === 'excel'
                  ? 'bg-white text-[#047857] shadow-xs font-semibold'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              Microsoft Excel
              <span className="hidden xl:inline text-[#94A3B8]"> · Siap Diisi</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeLanguage === 'other'}
              onClick={() => onSelectLanguage('other')}
              className={`hidden md:inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] ${
                activeLanguage === 'other'
                  ? 'bg-white text-[#0F172A] shadow-xs font-semibold'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              Bahasa Asing Lainnya
              <span className="hidden xl:inline text-[#94A3B8]"> · Siap Diisi</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeLanguage === 'add'}
              onClick={() => onSelectLanguage('add')}
              aria-label="Tambah bidang belajar baru"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] ${
                activeLanguage === 'add'
                  ? 'bg-white text-[#0F172A] shadow-xs font-semibold'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden lg:inline">Tambah Bidang Belajar</span>
            </button>
          </div>
        </div>

        {/* Right: Gamification Stats Bar */}
        <div
          aria-label="Statistik belajar harian"
          className="flex items-center gap-3.5 sm:gap-5 shrink-0 tabular-nums"
        >
          <div className="flex items-center gap-1.5" title="Streak Harian">
            <Flame className={`w-4 h-4 shrink-0 ${streakDays > 0 ? 'text-[#D97706]' : 'text-[#94A3B8]'}`} aria-hidden="true" />
            <div className="text-xs leading-none">
              <span className={`font-bold ${streakDays > 0 ? 'text-[#B45309]' : 'text-[#475569]'}`}>
                {streakDays}
              </span>
              <span className="hidden sm:inline text-[#64748B] ml-1">hr</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5" title="Total XP">
            <Zap className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
            <div className="text-xs leading-none">
              <span className="font-bold text-[#1E40AF]">{xp.toLocaleString('id-ID')}</span>
              <span className="hidden sm:inline text-[#64748B] ml-1">XP</span>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-1.5" title="Jumlah Kosakata Hafal">
            <BookCheck className="w-4 h-4 text-[#059669] shrink-0" aria-hidden="true" />
            <div className="text-xs leading-none">
              <span className="font-bold text-[#047857]">{memorizedCount}</span>
              <span className="text-[#64748B]">/{totalVocabCount}</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
