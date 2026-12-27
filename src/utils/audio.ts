export interface SpeakOptions {
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

let cachedJaVoice: SpeechSynthesisVoice | null = null;

function findJapaneseVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return cachedJaVoice;

  const exactMatch = voices.find((v) => v.lang.toLowerCase() === 'ja-jp');
  const prefixMatch = voices.find((v) => v.lang.toLowerCase().startsWith('ja'));
  cachedJaVoice = exactMatch ?? prefixMatch ?? null;
  return cachedJaVoice;
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function stopSpeaking(): void {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakJapanese(text: string, options: SpeakOptions = {}): void {
  const { rate = 0.92, onStart, onEnd, onError } = options;

  if (!isSpeechSupported()) {
    onError?.('Browser ini belum mendukung fitur suara ja-JP (Web Speech API).');
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    utterance.rate = rate;
    utterance.pitch = 1.0;

    const voice = findJapaneseVoice();
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => {
      onEnd?.();
      onError?.('Suara tidak dapat diputar. Pastikan volume aktif atau coba browser lain.');
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd?.();
    onError?.('Gagal memutar audio ja-JP di perangkat ini.');
  }
}
