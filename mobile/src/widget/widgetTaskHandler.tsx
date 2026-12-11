import React from 'react';
import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { buildSummaryVoiceScript } from '../data/voiceScripts';
import { fetchRegionSummary } from '../services/apiClient';
import { loadSettings } from '../services/storageService';
import { speakText } from '../services/voiceService';
import { SiagaGampongWidget } from './SiagaGampongWidget';

/**
 * Android background task handler for Siaga Gampong Home Screen Widget.
 * Renders latest cached/fetched MAGMA data and handles quick audio playback
 * directly when the user taps the speaker button on the widget.
 */
export async function widgetTaskHandler(props: WidgetTaskHandlerProps): Promise<void> {
  const settings = await loadSettings();
  const regionId = settings.selectedRegionId ?? 'bener_meriah';
  const summary = await fetchRegionSummary(regionId, {
    simulateOffline: settings.simulateOfflineMode,
  });

  switch (props.widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE':
    case 'WIDGET_RESIZED':
      props.renderWidget(<SiagaGampongWidget summary={summary} />);
      break;

    case 'WIDGET_CLICK':
      if (props.clickAction === 'PLAY_AUDIO') {
        const script = buildSummaryVoiceScript(summary, settings.voiceLanguage);
        await speakText({
          text: script,
          language: settings.voiceLanguage,
          volumePercent: settings.voiceVolume,
        });
      }
      props.renderWidget(<SiagaGampongWidget summary={summary} />);
      break;

    case 'WIDGET_DELETED':
    default:
      break;
  }
}
