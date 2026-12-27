import {
  AlertCircle,
  Award,
  BookMarked,
  BookOpen,
  FileSpreadsheet,
  Globe2,
  Layers,
  Map,
  Plus,
  Settings,
  X,
} from 'lucide-react';
import type { ActiveLanguage, AppView, Lesson } from '../types/curriculum';

interface SidebarProps {
  currentView: AppView;
  activeLanguage: ActiveLanguage;
  weakCount: number;
  nextLesson: Lesson;
  passedCount: number;
  totalReadyCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onNavigate: (view: AppView) => void;
  onSelectJapanese: () => void;
  onSelectSubject: (subject: ActiveLanguage) => void;
  onContinueLesson: () => void;
}

const NAV_ITEMS: Array<{
  id: AppView;
  label: string;
  description: string;
  icon: typeof Map;
}> = [
  { id: 'roadmap', label: 'Peta Belajar', description: 'Belajar bertahap dari dasar', icon: Map },
  { id: 'vocab', label: 'Pusat Kosakata', description: 'Latihan bebas 800+ kata', icon: Layers },
  { id: 'reference', label: 'Referensi Cepat', description: 'Buku saku interaktif', icon: BookMarked },
  { id: 'mock', label: 'Simulasi Ujian N5', description: '3 sesi latihan berwaktu', icon: Award },
  { id: 'weak', label: 'Materi Lemah', description: 'Ulas soal yang terlewat', icon: AlertCircle },
  { id: 'progress', label: 'Pengaturan & Backup', description: 'Progres & cadangan data', icon: Settings },
];

export function Sidebar({
  currentView,
  activeLanguage,
  weakCount,
  nextLesson,
  passedCount,
  totalReadyCount,
  mobileOpen,
  onCloseMobile,
  onNavigate,
  onSelectJapanese,
  onSelectSubject,
  onContinueLesson,
}: SidebarProps) {
  const pct = totalReadyCount > 0 ? Math.round((passedCount / totalReadyCount) * 100) : 0;

  const handleNavClick = (view: AppView) => {
    onSelectJapanese();
    onNavigate(view);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E2E8F0]">
      {/* Brand Block */}
      <div className="h-16 px-5 border-b border-[#E2E8F0] flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={() => handleNavClick('roadmap')}
          className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40 rounded-lg cursor-pointer"
        >
          <span className="block font-display text-xl font-extrabold tracking-tight text-[#0F172A] leading-none">
            MySkillHub
          </span>
          <span className="block text-[11px] font-medium text-[#64748B] mt-1">
            Panduan Belajar Bahasa Jepang Terstruktur
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Tutup navigasi"
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Menu utama MySkillHub" className="flex-1 overflow-y-auto p-3.5 space-y-1.5">
        {/* Subject Switcher inside Sidebar */}
        <p className="px-3 pt-1 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
          Bidang Belajar
        </p>
        <div className="space-y-1 pb-3 mb-2 border-b border-[#F1F5F9]">
          <button
            type="button"
            onClick={() => {
              onSelectSubject('ja');
              onCloseMobile();
            }}
            className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeLanguage === 'ja'
                ? 'bg-[#EFF6FF] text-[#1E40AF]'
                : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
            }`}
          >
            <span className="truncate">Bahasa Jepang</span>
            <span className="text-[10px] font-bold text-[#059669] shrink-0">Aktif</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectSubject('excel');
              onCloseMobile();
            }}
            className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              activeLanguage === 'excel'
                ? 'bg-[#ECFDF5] text-[#047857] font-semibold'
                : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
            }`}
          >
            <span className="inline-flex items-center gap-2 truncate">
              <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Microsoft Excel
            </span>
            <span className="text-[10px] text-[#94A3B8] shrink-0">Siap</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectSubject('other');
              onCloseMobile();
            }}
            className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              activeLanguage === 'other'
                ? 'bg-[#F1F5F9] text-[#0F172A] font-semibold'
                : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
            }`}
          >
            <span className="inline-flex items-center gap-2 truncate">
              <Globe2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Bahasa Asing Lainnya
            </span>
            <span className="text-[10px] text-[#94A3B8] shrink-0">Siap</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectSubject('add');
              onCloseMobile();
            }}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              activeLanguage === 'add'
                ? 'bg-[#F1F5F9] text-[#0F172A] font-semibold'
                : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
            }`}
          >
            <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Tambah Bidang Belajar</span>
          </button>
        </div>

        <p className="px-3 pt-1 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
          Bahasa Jepang · JLPT N5
        </p>

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            activeLanguage === 'ja' &&
            (currentView === item.id || (currentView === 'lesson' && item.id === 'roadmap'));

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-left transition-all cursor-pointer min-h-[46px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40 ${
                isActive
                  ? 'bg-[#EFF6FF] text-[#1E40AF] border border-[#BFDBFE] font-semibold'
                  : 'text-[#475569] border border-transparent hover:bg-[#F8FAFC] hover:text-[#0F172A]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-5 h-5 shrink-0 ${isActive ? 'text-[#2563EB]' : 'text-[#64748B]'}`}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <span className="block text-sm leading-tight truncate">{item.label}</span>
                  <span className={`block text-[11px] leading-tight mt-0.5 truncate ${isActive ? 'text-[#3B82F6]' : 'text-[#94A3B8]'}`}>
                    {item.description}
                  </span>
                </div>
              </div>

              {item.id === 'weak' && weakCount > 0 && (
                <span className="text-xs font-bold text-[#B91C1C] tabular-nums shrink-0">
                  {weakCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Quick-Continue Card */}
      <div className="p-3.5 border-t border-[#E2E8F0] shrink-0">
        <div className="bg-[#F4F6FA] rounded-xl p-3.5 space-y-3">
          <div className="flex items-center justify-between text-xs tabular-nums">
            <span className="font-semibold text-[#0F172A]">Progres Kurikulum</span>
            <span className="font-bold text-[#059669]">{pct}%</span>
          </div>
          <div className="h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#10B981] rounded-full transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          <button
            type="button"
            onClick={() => {
              onSelectJapanese();
              onContinueLesson();
              onCloseMobile();
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-bold text-white bg-[#2563EB] hover:bg-[#1D4ED8] active:translate-y-[1px] border-b-[3px] border-[#1E40AF] rounded-xl transition-all cursor-pointer min-h-[42px]"
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Lanjutkan Pelajaran {nextLesson.code}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full shadow-xl z-10">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
