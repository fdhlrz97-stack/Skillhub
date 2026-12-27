import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AppView } from '../types/curriculum';

interface HeaderProps {
  currentView: AppView;
  weakCount: number;
  onNavigate: (view: AppView) => void;
  onContinue: () => void;
}

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'roadmap', label: 'Peta Belajar' },
  { id: 'vocab', label: 'Bank Kosakata' },
  { id: 'weak', label: 'Materi Lemah' },
  { id: 'mock', label: 'Simulasi Ujian N5' },
  { id: 'progress', label: 'Progres' },
];

export function Header({ currentView, weakCount, onNavigate, onContinue }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E2E6EC]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text wordmark */}
        <button
          type="button"
          onClick={() => handleNav('roadmap')}
          className="font-display text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40 rounded"
        >
          JalurN5
        </button>

        {/* Zone 2: Clean single-line text nav links */}
        <nav aria-label="Navigasi utama" className="hidden lg:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive = currentView === item.id || (currentView === 'lesson' && item.id === 'roadmap');
            const label = item.id === 'weak' && weakCount > 0 ? `${item.label} (${weakCount})` : item.label;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 border-b-2 transition-colors cursor-pointer tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40 rounded-xs ${
                  isActive
                    ? 'text-[#1E3A8A] border-[#1E3A8A]'
                    : 'text-[#475569] border-transparent hover:text-[#0F172A] hover:border-[#CBD5E1]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (+ mobile menu trigger) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onContinue}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40"
          >
            Lanjutkan Belajar
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#0F172A] hover:bg-[#F1F4F8] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-[#E2E6EC] px-4 py-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = currentView === item.id || (currentView === 'lesson' && item.id === 'roadmap');
            const label = item.id === 'weak' && weakCount > 0 ? `${item.label} (${weakCount})` : item.label;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium min-h-[44px] tabular-nums transition-colors cursor-pointer ${
                  isActive ? 'bg-[#1E3A8A]/8 text-[#1E3A8A]' : 'text-[#475569] hover:bg-[#F7F8FA] hover:text-[#0F172A]'
                }`}
              >
                {label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              onContinue();
              setMobileOpen(false);
            }}
            className="w-full mt-2 px-4 py-2.5 text-sm font-medium text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-lg min-h-[44px] transition-colors cursor-pointer"
          >
            Lanjutkan Belajar
          </button>
        </div>
      )}
    </header>
  );
}
