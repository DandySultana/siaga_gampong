import { Platform } from 'react-native';
import * as Speech from 'expo-speech';
import { VoiceLanguage } from '../types/geohazard';

let activeSessionId = 0;
let isCurrentlySpeaking = false;
let fallbackTimer: ReturnType<typeof setTimeout> | null = null;

function clearFallbackTimer(): void {
  if (fallbackTimer) {
    clearTimeout(fallbackTimer);
    fallbackTimer = null;
  }
}

export function isWithinQuietHours(now: Date = new Date()): boolean {
  const hour = now.getHours();
  return hour >= 22 || hour < 5;
}

export async function stopVoice(): Promise<void> {
  activeSessionId += 1;
  clearFallbackTimer();
  const wasSpeaking = isCurrentlySpeaking;
  isCurrentlySpeaking = false;

  try {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return;
    }
    if (wasSpeaking) {
      await Speech.stop();
    }
  } catch {
    // Ignore stop errors if TTS engine is idle or unavailable
  }
}

/**
 * Deterministic instant TTS playback.
 * IMPORTANT: Never awaits getAvailableVoicesAsync() or unnecessary Speech.stop()
 * before Speech.speak(), because both can hang on first TTS init on some Android devices.
 * SpeechModule.kt already validates locale availability and falls back cleanly.
 */
export async function speakText(params: {
  text: string;
  language: VoiceLanguage;
  volumePercent: number;
  onStart?: () => void;
  onDone?: () => void;
  onError?: (reason?: string) => void;
}): Promise<void> {
  const { text, language, volumePercent, onStart, onDone, onError } = params;
  const volume = Math.max(0, Math.min(1, volumePercent / 100));

  if (isCurrentlySpeaking) {
    await stopVoice();
  } else {
    activeSessionId += 1;
    clearFallbackTimer();
  }

  const sessionId = ++activeSessionId;

  const finishIfCurrent = (cb?: () => void) => {
    if (sessionId !== activeSessionId) return;
    isCurrentlySpeaking = false;
    clearFallbackTimer();
    cb?.();
  };

  if (volume <= 0.01) {
    finishIfCurrent(onDone);
    return;
  }

  const rate = language === 'id' ? 0.96 : 0.88;
  isCurrentlySpeaking = true;

  // Safety timeout so UI never stays stuck in playing state
  const estimatedMs = Math.max(6000, Math.min(45000, text.length * 105));
  fallbackTimer = setTimeout(() => {
    finishIfCurrent(onDone);
  }, estimatedMs);

  if (Platform.OS === 'web') {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'id-ID';
        utterance.volume = volume;
        utterance.rate = rate;

        const voices = window.speechSynthesis.getVoices?.() ?? [];
        const idVoice = voices.find((v) => v.lang?.toLowerCase().startsWith('id'));
        if (idVoice) {
          utterance.voice = idVoice;
        }

        utterance.onstart = () => {
          if (sessionId === activeSessionId) onStart?.();
        };
        utterance.onend = () => finishIfCurrent(onDone);
        utterance.onerror = () => finishIfCurrent(() => onError?.('Web speech gagal diputar'));
        window.speechSynthesis.speak(utterance);
        return;
      }
    } catch {
      finishIfCurrent(() => onError?.('Browser tidak mendukung Web Speech API'));
    }
    return;
  }

  try {
    // Fire Speech.speak immediately without blocking async calls beforehand.
    // Android SpeechModule.kt accepts ISO 639-1 ("id") and falls back to device locale if missing.
    Speech.speak(text, {
      language: 'id',
      pitch: 1.0,
      rate,
      volume,
      onStart: () => {
        if (sessionId === activeSessionId) onStart?.();
      },
      onDone: () => finishIfCurrent(onDone),
      onStopped: () => finishIfCurrent(onDone),
      onError: (err) => {
        const msg = err?.message || 'Mesin TTS Android tidak aktif. Cek Setelan → Text-to-Speech.';
        finishIfCurrent(() => onError?.(msg));
      },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Gagal memanggil mesin suara perangkat.';
    finishIfCurrent(() => onError?.(msg));
  }
}
