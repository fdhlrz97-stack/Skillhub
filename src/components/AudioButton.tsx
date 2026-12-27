import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { speakJapanese } from '../utils/audio';

interface AudioButtonProps {
  text: string;
  label?: string;
  slow?: boolean;
  size?: 'sm' | 'md';
  variant?: 'default' | 'subtle' | 'primary';
  onError?: (msg: string) => void;
  className?: string;
}

export function AudioButton({
  text,
  label,
  slow = false,
  size = 'md',
  variant = 'default',
  onError,
  className = '',
}: AudioButtonProps) {
  const [speaking, setSpeaking] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    speakJapanese(text, {
      rate: slow ? 0.62 : 0.92,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onError: (msg) => {
        setSpeaking(false);
        onError?.(msg);
      },
    });
  };

  const sizeClass = size === 'sm' ? 'px-2.5 py-1.5 text-xs min-h-[34px]' : 'px-3.5 py-2 text-xs font-medium min-h-[40px]';

  const variantClass =
    variant === 'primary'
      ? 'bg-[#1E3A8A] text-white hover:bg-[#172E6E] border border-[#1E3A8A]'
      : variant === 'subtle'
      ? 'bg-[#F1F4F8] text-[#0F172A] hover:bg-[#E2E6EC] border border-transparent'
      : 'bg-white text-[#0F172A] hover:bg-[#F7F8FA] border border-[#E2E6EC]';

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label ? `${label} (${text})` : `Putar audio Jepang ${text}`}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40 ${sizeClass} ${variantClass} ${
        speaking ? 'ring-2 ring-[#1E3A8A]/35 text-[#1E3A8A]' : ''
      } ${className}`}
    >
      <Volume2 className={`w-3.5 h-3.5 shrink-0 ${speaking ? 'text-[#1E3A8A]' : ''}`} aria-hidden="true" />
      {label && <span>{label}</span>}
    </button>
  );
}
