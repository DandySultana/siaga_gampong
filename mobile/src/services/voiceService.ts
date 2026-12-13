import { Platform } from 'react-native';
import * as Speech from 'expo-speech';
import { VoiceLanguage } from '../types/geohazard';

let activeSessionId = 0;
let isCurrentlySpeaking = false;
let fallbackTimer: ReturnType<typeof setTimeout> | null = null;
let startWatchdogTimer: ReturnType<typeof setTimeout> | null = null;

interface CachedVoiceChoice {
  initialized: boolean;
  voiceIdentifier?: string;
  languageCode?: string;
  availableCount: number;
}

let cachedIndonesianVoice: CachedVoiceChoice = {
  initialized: false,
  availableCount: 0,
};

function clearTimers(): void {
  if (fallbackTimer) {
    clearTimeout(fallbackTimer);
    fallbackTimer = null;
  }
  if (startWatchdogTimer) {
    clearTimeout(startWatchdogTimer);
    startWatchdogTimer = null;
  }
}

export function isWithinQuietHours(now: Date = new Date()): boolean {
  const hour = now.getHours();
  return hour >= 22 || hour < 5;
}

/**
 * Pre-initializes Android/iOS TextToSpeech engine when the app starts and discovers
 * the best LOCAL (offline-capable) Indonesian voice so playback starts instantly
 * without stalling on network-only voices or first-call TTS engine binding.
 */
export async function warmupVoiceEngine(): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      window.speechSynthesis?.getVoices?.();
    } catch {
      // Ignore web voice warmup errors
    }
    return;
  }

  try {
    const voices = await Promise.race<Speech.Voice[]>([
      Speech.getAvailableVoicesAsync(),
      new Promise<Speech.Voice[]>((resolve) => setTimeout(() => resolve([]), 3500)),
    ]);

    const idVoices = voices.filter((v) => {
      const lang = (v.language ?? '').toLowerCase();
      return lang === 'id' || lang.startsWith('id-') || lang === 'in' || lang.startsWith('in-');
    });

    // Strongly prefer offline/local voices (avoid "-network" Google TTS voices that stay silent offline)
    const localIdVoice =
      idVoices.find((v) => {
        const key = `${v.identifier ?? ''} ${v.name ?? ''}`.toLowerCase();
        return key.includes('local') && !key.includes('network');
      }) ??
      idVoices.find((v) => {
        const key = `${v.identifier ?? ''} ${v.name ?? ''}`.toLowerCase();
        return !key.includes('network');
      }) ??
      idVoices[0];

    cachedIndonesianVoice = {
      initialized: true,
      voiceIdentifier: localIdVoice?.identifier,
      languageCode: localIdVoice ? 'id' : undefined,
      availableCount: voices.length,
    };
  } catch {
    cachedIndonesianVoice = {
      initialized: true,
      availableCount: 0,
    };
  }
}

export async function stopVoice(): Promise<void> {
  activeSessionId += 1;
  clearTimers();
  isCurrentlySpeaking = false;

  try {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return;
    }
    await Speech.stop();
  } catch {
    // Ignore stop errors if TTS engine is idle or unavailable
  }
}

/**
 * Deterministic TTS playback with automatic local-voice preference and Android fallback retry.
 * - Prefers local offline Indonesian voice so audio works reliably without internet.
 * - If Android TTS does not emit onStart within 2.5s (e.g. missing Indonesian voice pack or
 *   stalled engine), automatically retries once with the device's default TTS voice.
 * - Surfaces an actionable message if the device TTS engine fails or volume is 0%.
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
    clearTimers();
  }

  const sessionId = ++activeSessionId;

  const finishIfCurrent = (cb?: () => void) => {
    if (sessionId !== activeSessionId) return;
    isCurrentlySpeaking = false;
    clearTimers();
    cb?.();
  };

  if (volume <= 0.01) {
    finishIfCurrent(() =>
      onError?.('Volume suara aplikasi berada di 0%. Naikkan slider Volume di Pengaturan.')
    );
    return;
  }

  const rate = language === 'id' ? 0.96 : 0.9;
  isCurrentlySpeaking = true;

  const estimatedMs = Math.max(8000, Math.min(50000, text.length * 115));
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
        utterance.onerror = () =>
          finishIfCurrent(() => onError?.('Web speech gagal diputar'));
        window.speechSynthesis.speak(utterance);
        return;
      }
    } catch {
      finishIfCurrent(() => onError?.('Browser tidak mendukung Web Speech API'));
    }
    return;
  }

  // Ensure TTS engine has had a quick chance to warm up if not done yet
  if (!cachedIndonesianVoice.initialized) {
    await warmupVoiceEngine();
    if (sessionId !== activeSessionId) return;
  }

  const attemptSpeak = (useDefaultFallback: boolean) => {
    if (sessionId !== activeSessionId) return;
    let started = false;

    const options: Speech.SpeechOptions = {
      pitch: 1.0,
      rate,
      volume,
      onStart: () => {
        started = true;
        if (startWatchdogTimer) {
          clearTimeout(startWatchdogTimer);
          startWatchdogTimer = null;
        }
        if (sessionId === activeSessionId) onStart?.();
      },
      onDone: () => finishIfCurrent(onDone),
      onStopped: () => {
        // Ignore stop callback triggered internally when switching to fallback retry
        if (started) {
          finishIfCurrent(onDone);
        }
      },
      onError: () => {
        if (!useDefaultFallback && sessionId === activeSessionId) {
          attemptSpeak(true);
          return;
        }
        finishIfCurrent(() =>
          onError?.(
            'Suara belum dapat diputar. Pastikan volume Media HP naik dan layanan Text-to-Speech (Google Speech) aktif di Setelan HP.'
          )
        );
      },
    };

    if (!useDefaultFallback) {
      options.language = cachedIndonesianVoice.languageCode ?? 'id';
      if (cachedIndonesianVoice.voiceIdentifier) {
        options.voice = cachedIndonesianVoice.voiceIdentifier;
      }
    }

    if (startWatchdogTimer) {
      clearTimeout(startWatchdogTimer);
    }

    // Watchdog: if Android TTS silently fails to start within 2.5s, retry with device default voice
    startWatchdogTimer = setTimeout(() => {
      if (sessionId !== activeSessionId || started) return;
      if (!useDefaultFallback) {
        Speech.stop()
          .catch(() => {})
          .finally(() => attemptSpeak(true));
      } else {
        finishIfCurrent(() =>
          onError?.(
            'Suara tidak terdengar. Cek volume Media HP Anda & aktifkan "Pengenalan & Sintesis Ucapan Google" (Text-to-Speech) di Setelan Android.'
          )
        );
      }
    }, 2500);

    try {
      Speech.speak(text, options);
    } catch {
      if (!useDefaultFallback && sessionId === activeSessionId) {
        attemptSpeak(true);
      } else {
        finishIfCurrent(() =>
          onError?.('Gagal memanggil mesin suara perangkat Android.')
        );
      }
    }
  };

  // Clear any stuck TTS queue before speaking
  try {
    await Speech.stop();
  } catch {
    // Ignore idle stop error
  }
  if (sessionId !== activeSessionId) return;

  attemptSpeak(false);
}
