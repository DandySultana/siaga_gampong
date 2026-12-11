import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getRegionById } from '../data/regions';
import {
  buildDetailVoiceScript,
  buildSummaryVoiceScript,
  buildTestVoiceScript,
} from '../data/voiceScripts';
import { fetchRegionSummary } from '../services/apiClient';
import {
  DEFAULT_SETTINGS,
  loadSettings,
  saveSettings,
} from '../services/storageService';
import { speakText, stopVoice } from '../services/voiceService';
import { syncAndroidHomeWidget } from '../services/widgetSyncService';
import {
  HazardCardData,
  RegionGeohazardSummary,
  RegionId,
  UserSettings,
  VoiceLanguage,
} from '../types/geohazard';

interface AppContextValue {
  isHydrated: boolean;
  isLoadingData: boolean;
  settings: UserSettings;
  summary: RegionGeohazardSummary | null;
  isSpeaking: boolean;
  speakingSource: 'home' | 'detail' | 'test' | 'widget' | null;
  activeVoiceTranscript: string | null;
  selectRegion: (regionId: RegionId) => Promise<void>;
  refreshSummary: () => Promise<void>;
  toggleHazard: (key: keyof UserSettings['enabledHazards']) => Promise<void>;
  setVoiceLanguage: (lang: VoiceLanguage) => Promise<void>;
  setVoiceVolume: (volume: number) => Promise<void>;
  toggleQuietHours: () => Promise<void>;
  toggleSimulateOffline: () => Promise<void>;
  playSummaryAudio: (source?: 'home' | 'widget') => Promise<void>;
  playDetailAudio: (hazard: HazardCardData) => Promise<void>;
  playTestAudio: () => Promise<void>;
  stopAudio: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isHydrated, setIsHydrated] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [summary, setSummary] = useState<RegionGeohazardSummary | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingSource, setSpeakingSource] = useState<
    'home' | 'detail' | 'test' | 'widget' | null
  >(null);
  const [activeVoiceTranscript, setActiveVoiceTranscript] = useState<string | null>(null);

  const loadRegionData = useCallback(
    async (regionId: RegionId, simulateOffline: boolean) => {
      // Optimistic instant render from local cache/baseline while live backend refreshes
      setIsLoadingData(true);
      try {
        const nextSummary = await fetchRegionSummary(regionId, { simulateOffline });
        setSummary(nextSummary);
        await syncAndroidHomeWidget(nextSummary).catch(() => {});
      } catch {
        // Keep last visible state on unexpected failure
      } finally {
        setIsLoadingData(false);
      }
    },
    []
  );

  useEffect(() => {
    let mounted = true;
    (async () => {
      const stored = await loadSettings();
      if (!mounted) return;
      setSettings(stored);
      if (stored.selectedRegionId) {
        await loadRegionData(stored.selectedRegionId, stored.simulateOfflineMode);
      }
      if (mounted) {
        setIsHydrated(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [loadRegionData]);

  const updateSettings = useCallback(async (next: UserSettings) => {
    setSettings(next);
    await saveSettings(next);
  }, []);

  const selectRegion = useCallback(
    async (regionId: RegionId) => {
      const regionInfo = getRegionById(regionId);
      const next: UserSettings = {
        ...settings,
        selectedRegionId: regionId,
        voiceLanguage: settings.selectedRegionId
          ? settings.voiceLanguage
          : regionInfo.defaultVoiceLanguage,
      };
      await updateSettings(next);
      await loadRegionData(regionId, next.simulateOfflineMode);
    },
    [settings, updateSettings, loadRegionData]
  );

  const refreshSummary = useCallback(async () => {
    if (!settings.selectedRegionId) return;
    await loadRegionData(settings.selectedRegionId, settings.simulateOfflineMode);
  }, [settings.selectedRegionId, settings.simulateOfflineMode, loadRegionData]);

  const toggleHazard = useCallback(
    async (key: keyof UserSettings['enabledHazards']) => {
      const next: UserSettings = {
        ...settings,
        enabledHazards: {
          ...settings.enabledHazards,
          [key]: !settings.enabledHazards[key],
        },
      };
      await updateSettings(next);
    },
    [settings, updateSettings]
  );

  const setVoiceLanguage = useCallback(
    async (lang: VoiceLanguage) => {
      await updateSettings({ ...settings, voiceLanguage: lang });
    },
    [settings, updateSettings]
  );

  const setVoiceVolume = useCallback(
    async (volume: number) => {
      await updateSettings({ ...settings, voiceVolume: Math.round(volume) });
    },
    [settings, updateSettings]
  );

  const toggleQuietHours = useCallback(async () => {
    await updateSettings({ ...settings, quietHoursEnabled: !settings.quietHoursEnabled });
  }, [settings, updateSettings]);

  const toggleSimulateOffline = useCallback(async () => {
    const nextOffline = !settings.simulateOfflineMode;
    const next: UserSettings = { ...settings, simulateOfflineMode: nextOffline };
    await updateSettings(next);
    if (next.selectedRegionId) {
      await loadRegionData(next.selectedRegionId, nextOffline);
    }
  }, [settings, updateSettings, loadRegionData]);

  const stopAudio = useCallback(async () => {
    await stopVoice();
    setIsSpeaking(false);
    setSpeakingSource(null);
    setActiveVoiceTranscript(null);
  }, []);

  const playScript = useCallback(
    async (
      source: 'home' | 'detail' | 'test' | 'widget',
      script: string
    ) => {
      if (isSpeaking && speakingSource === source) {
        await stopAudio();
        return;
      }
      setIsSpeaking(true);
      setSpeakingSource(source);
      setActiveVoiceTranscript(script);
      await speakText({
        text: script,
        language: settings.voiceLanguage,
        volumePercent: settings.voiceVolume,
        onDone: () => {
          setIsSpeaking(false);
          setSpeakingSource(null);
          setActiveVoiceTranscript(null);
        },
        onError: (reason) => {
          setIsSpeaking(false);
          setSpeakingSource(null);
          if (reason) {
            setActiveVoiceTranscript(`Info audio: ${reason}`);
            setTimeout(() => setActiveVoiceTranscript(null), 4000);
          } else {
            setActiveVoiceTranscript(null);
          }
        },
      });
    },
    [isSpeaking, speakingSource, stopAudio, settings.voiceLanguage, settings.voiceVolume]
  );

  const playSummaryAudio = useCallback(
    async (source: 'home' | 'widget' = 'home') => {
      if (!summary) return;
      const script = buildSummaryVoiceScript(summary, settings.voiceLanguage);
      await playScript(source, script);
    },
    [summary, settings.voiceLanguage, playScript]
  );

  const playDetailAudio = useCallback(
    async (hazard: HazardCardData) => {
      if (!summary) return;
      const script = buildDetailVoiceScript(summary.regionName, hazard, settings.voiceLanguage);
      await playScript('detail', script);
    },
    [summary, settings.voiceLanguage, playScript]
  );

  const playTestAudio = useCallback(async () => {
    const regionName = settings.selectedRegionId
      ? getRegionById(settings.selectedRegionId).name
      : 'Bener Meriah';
    const script = buildTestVoiceScript(regionName, settings.voiceLanguage);
    await playScript('test', script);
  }, [settings.selectedRegionId, settings.voiceLanguage, playScript]);

  return (
    <AppContext.Provider
      value={{
        isHydrated,
        isLoadingData,
        settings,
        summary,
        isSpeaking,
        speakingSource,
        activeVoiceTranscript,
        selectRegion,
        refreshSummary,
        toggleHazard,
        setVoiceLanguage,
        setVoiceVolume,
        toggleQuietHours,
        toggleSimulateOffline,
        playSummaryAudio,
        playDetailAudio,
        playTestAudio,
        stopAudio,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
