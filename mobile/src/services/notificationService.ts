import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { getShortActionText } from '../data/voiceScripts';
import {
  AlertFilterMode,
  RegionGeohazardSummary,
  VoiceLanguage,
} from '../types/geohazard';
import { isWithinQuietHours } from './voiceService';

if (Platform.OS !== 'web') {
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
  } catch {
    // Ignore if notifications handler cannot register in restricted environments
  }
}

/**
 * Triggers a local Android/iOS lock-screen notification for testing & demo.
 * Respects Jam Senyap (22.00 - 05.00 WIB) when quietHoursEnabled is true,
 * while optionally keeping Siaga (Level III) & Awas (Level IV) audible when
 * overrideQuietForSiagaAwas is enabled.
 * Always includes full MAGMA Indonesia, PVMBG attribution, timestamp,
 * concise action guidance, and non-official disclaimer.
 */
export async function triggerSampleLockScreenNotification(
  summary: RegionGeohazardSummary,
  options: {
    language: VoiceLanguage;
    quietHoursEnabled: boolean;
    overrideQuietForSiagaAwas?: boolean;
    alertFilterMode?: AlertFilterMode;
  }
): Promise<{ sent: boolean; message: string }> {
  const headline = summary.hazards[summary.headlineItemCategory];
  const isSiagaOrAwas = (headline?.officialLevel ?? 0) >= 3;
  const isImportantEvent =
    headline.category === 'volcano'
      ? (headline.officialLevel ?? 1) >= 2 || headline.hasNewInfo
      : headline.hasNewInfo;
  const filteredAsRoutine =
    options.alertFilterMode === 'important' && !isImportantEvent;
  const silentNow =
    options.quietHoursEnabled &&
    isWithinQuietHours() &&
    !(options.overrideQuietForSiagaAwas && isSiagaOrAwas);

  if (Platform.OS === 'web') {
    return {
      sent: true,
      message: silentNow
        ? 'Contoh notifikasi terkirim dalam mode senyap (Jam senyap 22.00–05.00 WIB aktif).'
        : 'Contoh notifikasi aktif! Di Android, notifikasi tampil di layar kunci disertai suara.',
    };
  }

  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      return {
        sent: false,
        message: 'Izin notifikasi belum diberikan pada perangkat Android.',
      };
    }

    const shortAction = getShortActionText(headline, options.language);
    const offlinePrefix =
      summary.isOfflineCache || summary.isStaleCache
        ? '(Bukan data terkini / cache offline) '
        : '';
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `Info baru • ${summary.regionName}`,
        body: `${offlinePrefix}${headline.title}. ${shortAction} ${summary.updatedAtDisplay}. MAGMA Indonesia, PVMBG. Bukan kanal peringatan resmi PVMBG.`,
        sound: !silentNow,
        data: {
          regionId: summary.regionId,
          category: headline.category,
        },
      },
      trigger: null,
    });

    return {
      sent: true,
      message: silentNow
        ? 'Notifikasi sistem terkirim dalam mode senyap (Jam senyap 22.00–05.00 WIB aktif).'
        : filteredAsRoutine
          ? 'Contoh notifikasi terkirim. Catatan: saat ini filter "Yang penting" aktif — pembaruan rutin Level I tidak akan membunyikan peringatan otomatis kecuali ada status Waspada+ atau kejadian baru.'
          : 'Notifikasi sistem terkirim! Cek panel notifikasi / layar kunci Android Anda.',
    };
  } catch {
    return {
      sent: false,
      message: 'Tidak dapat mengirim notifikasi sistem pada lingkungan ini.',
    };
  }
}
