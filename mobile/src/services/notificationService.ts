import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { getShortActionText } from '../data/voiceScripts';
import { RegionGeohazardSummary, VoiceLanguage } from '../types/geohazard';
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
 * and always includes full MAGMA Indonesia, PVMBG attribution, timestamp,
 * concise action guidance, and non-official disclaimer.
 */
export async function triggerSampleLockScreenNotification(
  summary: RegionGeohazardSummary,
  options: { language: VoiceLanguage; quietHoursEnabled: boolean }
): Promise<{ sent: boolean; message: string }> {
  const silentNow = options.quietHoursEnabled && isWithinQuietHours();

  if (Platform.OS === 'web') {
    return {
      sent: false,
      message: silentNow
        ? 'Pratinjau notifikasi tampil di atas (Jam senyap 22.00–05.00 WIB aktif: suara otomatis disenyapkan). Di Android, tombol ini mengirim notifikasi sistem asli.'
        : 'Pratinjau notifikasi layar kunci tampil langsung di layar ini. Di perangkat Android, tombol ini mengirim notifikasi sistem asli.',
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

    const headline = summary.hazards[summary.headlineItemCategory];
    const shortAction = getShortActionText(headline, options.language);
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `Informasi dari MAGMA — ${summary.regionName}`,
        body: `${headline.title}. ${shortAction} Diperbarui ${summary.updatedAtDisplay}. Sumber: MAGMA Indonesia, PVMBG. Bukan kanal peringatan resmi PVMBG.`,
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
        : 'Notifikasi sistem terkirim! Cek panel notifikasi / layar kunci Android Anda.',
    };
  } catch {
    return {
      sent: false,
      message: 'Tidak dapat mengirim notifikasi sistem pada lingkungan ini.',
    };
  }
}
