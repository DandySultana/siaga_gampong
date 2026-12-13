import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DISASTER_GUIDES } from '../data/guides';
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
  AlertFilterMode,
  EmergencyBagKey,
  FamilyContact,
  GuideTabKey,
  HazardCardData,
  RegionGeohazardSummary,
  RegionId,
  UserMode,
  UserSettings,
  VoiceLanguage,
} from '../types/geohazard';

export type SpeakingSource =
  | 'home'
  | 'detail'
  | 'test'
  | 'widget'
  | 'guide'
  | 'onboarding'
  | null;

interface AppContextValue {
  isHydrated: boolean;
  isLoadingData: boolean;
  settings: UserSettings;
  summary: RegionGeohazardSummary | null;
  isSpeaking: boolean;
  speakingSource: SpeakingSource;
  activeVoiceTranscript: string | null;
  setUserMode: (mode: UserMode) => Promise<void>;
  completeOnboarding: (mode?: UserMode) => Promise<void>;
  selectRegion: (regionId: RegionId, preserveLanguage?: boolean) => Promise<void>;
  refreshSummary: () => Promise<void>;
  toggleHazard: (key: keyof UserSettings['enabledHazards']) => Promise<void>;
  setAlertFilterMode: (mode: AlertFilterMode) => Promise<void>;
  setVoiceLanguage: (lang: VoiceLanguage) => Promise<void>;
  setVoiceVolume: (volume: number) => Promise<void>;
  toggleQuietHours: () => Promise<void>;
  toggleOverrideQuietForSiagaAwas: () => Promise<void>;
  setPermissionFlags: (flags: {
    notificationsEnabled?: boolean;
    backgroundAlertEnabled?: boolean;
    widgetPinnedHint?: boolean;
  }) => Promise<void>;
  toggleSimulateOffline: () => Promise<void>;
  addFamilyContact: (name: string, phone: string) => Promise<void>;
  removeFamilyContact: (id: string) => Promise<void>;
  setSafeMessage: (message: string) => Promise<void>;
  setAssemblyPoint: (regionId: RegionId, text: string) => Promise<void>;
  toggleBagItem: (key: EmergencyBagKey) => Promise<void>;
  playSummaryAudio: (source?: 'home' | 'widget') => Promise<void>;
  playDetailAudio: (hazard: HazardCardData) => Promise<void>;
  playGuideAudio: (tab: GuideTabKey) => Promise<void>;
  playTestAudio: (overrideLang?: VoiceLanguage, source?: 'test' | 'onboarding') => Promise<void>;
  stopAudio: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isHydrated, setIsHydrated] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [summary, setSummary] = useState<RegionGeohazardSummary | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingSource, setSpeakingSource] = useState<SpeakingSource>(null);
  const [activeVoiceTranscript, setActiveVoiceTranscript] = useState<string | null>(null);

  const loadRegionData = useCallback(
    async (regionId: RegionId, simulateOffline: boolean) => {
      setIsLoadingData(true);
      try {
        const nextSummary = await fetchRegionSummary(regionId, { simulateOffline });
        setSummary(nextSummary);
        await syncAndroidHomeWidget(nextSummary).catch(() => {});
      } catch {
        // Keep last visible summary on unexpected failure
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
      setIsHydrated(true);
      const initialRegion: RegionId = stored.selectedRegionId ?? 'banda_aceh';
      loadRegionData(initialRegion, stored.simulateOfflineMode).catch(() => {});
    })();
    return () => {
      mounted = false;
    };
  }, [loadRegionData]);

  const updateSettings = useCallback(async (updater: (prev: UserSettings) => UserSettings) => {
    let nextValue: UserSettings | null = null;
    setSettings((prev) => {
      nextValue = updater(prev);
      return nextValue;
    });
    if (nextValue) {
      await saveSettings(nextValue);
    }
  }, []);

  const setUserMode = useCallback(
    async (mode: UserMode) => {
      await updateSettings((prev) => ({ ...prev, userMode: mode }));
    },
    [updateSettings]
  );

  const completeOnboarding = useCallback(
    async (mode?: UserMode) => {
      await updateSettings((prev) => ({
        ...prev,
        hasCompletedOnboarding: true,
        userMode: mode ?? prev.userMode,
      }));
    },
    [updateSettings]
  );

  const selectRegion = useCallback(
    async (regionId: RegionId, preserveLanguage = true) => {
      const regionInfo = getRegionById(regionId);
      let nextOffline = false;
      await updateSettings((prev) => {
        nextOffline = prev.simulateOfflineMode;
        return {
          ...prev,
          selectedRegionId: regionId,
          voiceLanguage: preserveLanguage
            ? prev.voiceLanguage
            : regionInfo.defaultVoiceLanguage,
        };
      });
      await loadRegionData(regionId, nextOffline);
    },
    [updateSettings, loadRegionData]
  );

  const refreshSummary = useCallback(async () => {
    const regionId = settings.selectedRegionId ?? 'banda_aceh';
    await loadRegionData(regionId, settings.simulateOfflineMode);
  }, [settings.selectedRegionId, settings.simulateOfflineMode, loadRegionData]);

  const toggleHazard = useCallback(
    async (key: keyof UserSettings['enabledHazards']) => {
      await updateSettings((prev) => ({
        ...prev,
        enabledHazards: {
          ...prev.enabledHazards,
          [key]: !prev.enabledHazards[key],
        },
      }));
    },
    [updateSettings]
  );

  const setAlertFilterMode = useCallback(
    async (mode: AlertFilterMode) => {
      await updateSettings((prev) => ({ ...prev, alertFilterMode: mode }));
    },
    [updateSettings]
  );

  const setVoiceLanguage = useCallback(
    async (lang: VoiceLanguage) => {
      await updateSettings((prev) => ({ ...prev, voiceLanguage: lang }));
    },
    [updateSettings]
  );

  const setVoiceVolume = useCallback(
    async (volume: number) => {
      await updateSettings((prev) => ({ ...prev, voiceVolume: Math.round(volume) }));
    },
    [updateSettings]
  );

  const toggleQuietHours = useCallback(async () => {
    await updateSettings((prev) => ({
      ...prev,
      quietHoursEnabled: !prev.quietHoursEnabled,
    }));
  }, [updateSettings]);

  const toggleOverrideQuietForSiagaAwas = useCallback(async () => {
    await updateSettings((prev) => ({
      ...prev,
      overrideQuietForSiagaAwas: !prev.overrideQuietForSiagaAwas,
    }));
  }, [updateSettings]);

  const setPermissionFlags = useCallback(
    async (flags: {
      notificationsEnabled?: boolean;
      backgroundAlertEnabled?: boolean;
      widgetPinnedHint?: boolean;
    }) => {
      await updateSettings((prev) => ({
        ...prev,
        ...flags,
      }));
    },
    [updateSettings]
  );

  const toggleSimulateOffline = useCallback(async () => {
    let nextOffline = false;
    let regionId: RegionId = 'banda_aceh';
    await updateSettings((prev) => {
      nextOffline = !prev.simulateOfflineMode;
      regionId = prev.selectedRegionId ?? 'banda_aceh';
      return { ...prev, simulateOfflineMode: nextOffline };
    });
    await loadRegionData(regionId, nextOffline);
  }, [updateSettings, loadRegionData]);

  const addFamilyContact = useCallback(
    async (name: string, phone: string) => {
      const cleanName = name.trim();
      const cleanPhone = phone.trim();
      if (!cleanName || !cleanPhone) return;
      const newContact: FamilyContact = {
        id: `contact_${Date.now()}`,
        name: cleanName,
        phone: cleanPhone,
      };
      await updateSettings((prev) => ({
        ...prev,
        familyContacts: [...prev.familyContacts, newContact],
      }));
    },
    [updateSettings]
  );

  const removeFamilyContact = useCallback(
    async (id: string) => {
      await updateSettings((prev) => ({
        ...prev,
        familyContacts: prev.familyContacts.filter((c) => c.id !== id),
      }));
    },
    [updateSettings]
  );

  const setSafeMessage = useCallback(
    async (message: string) => {
      await updateSettings((prev) => ({
        ...prev,
        safeMessage: message,
      }));
    },
    [updateSettings]
  );

  const setAssemblyPoint = useCallback(
    async (regionId: RegionId, text: string) => {
      await updateSettings((prev) => ({
        ...prev,
        assemblyPoints: {
          ...prev.assemblyPoints,
          [regionId]: text.trim(),
        },
      }));
    },
    [updateSettings]
  );

  const toggleBagItem = useCallback(
    async (key: EmergencyBagKey) => {
      await updateSettings((prev) => ({
        ...prev,
        bagChecklist: {
          ...prev.bagChecklist,
          [key]: !prev.bagChecklist[key],
        },
      }));
    },
    [updateSettings]
  );

  const stopAudio = useCallback(async () => {
    await stopVoice();
    setIsSpeaking(false);
    setSpeakingSource(null);
    setActiveVoiceTranscript(null);
  }, []);

  const playScript = useCallback(
    async (
      source: Exclude<SpeakingSource, null>,
      script: string,
      languageOverride?: VoiceLanguage
    ) => {
      if (isSpeaking && speakingSource === source) {
        await stopAudio();
        return;
      }
      const lang = languageOverride ?? settings.voiceLanguage;
      setIsSpeaking(true);
      setSpeakingSource(source);
      setActiveVoiceTranscript(script);
      await speakText({
        text: script,
        language: lang,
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

  const playGuideAudio = useCallback(
    async (tab: GuideTabKey) => {
      const guide = DISASTER_GUIDES[tab];
      const script = guide.voiceScripts[settings.voiceLanguage];
      await playScript('guide', script);
    },
    [settings.voiceLanguage, playScript]
  );

  const playTestAudio = useCallback(
    async (overrideLang?: VoiceLanguage, source: 'test' | 'onboarding' = 'test') => {
      const lang = overrideLang ?? settings.voiceLanguage;
      const regionName = getRegionById(settings.selectedRegionId).shortName;
      const script = buildTestVoiceScript(regionName, lang);
      await playScript(source, script, lang);
    },
    [settings.selectedRegionId, settings.voiceLanguage, playScript]
  );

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
        setUserMode,
        completeOnboarding,
        selectRegion,
        refreshSummary,
        toggleHazard,
        setAlertFilterMode,
        setVoiceLanguage,
        setVoiceVolume,
        toggleQuietHours,
        toggleOverrideQuietForSiagaAwas,
        setPermissionFlags,
        toggleSimulateOffline,
        addFamilyContact,
        removeFamilyContact,
        setSafeMessage,
        setAssemblyPoint,
        toggleBagItem,
        playSummaryAudio,
        playDetailAudio,
        playGuideAudio,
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
