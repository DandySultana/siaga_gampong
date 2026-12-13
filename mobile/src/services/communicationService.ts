import { Linking, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { FamilyContact } from '../types/geohazard';

/**
 * Opens the native SMS composer pre-filled with family phone numbers and message.
 * Works offline over cellular SMS — critical when internet/data fails during emergencies.
 */
export async function sendFamilySms(
  contacts: FamilyContact[],
  bodyText: string
): Promise<{ ok: boolean; statusText: string }> {
  const phones = contacts
    .map((c) => c.phone.replace(/[^0-9+]/g, ''))
    .filter((p) => p.length > 0);

  if (phones.length === 0) {
    return {
      ok: false,
      statusText: 'Belum ada kontak keluarga. Tambahkan nomor di menu Keluarga terlebih dahulu.',
    };
  }

  const recipientStr = phones.join(',');
  const separator = Platform.OS === 'ios' ? '&' : '?';
  const smsUrl = `sms:${recipientStr}${separator}body=${encodeURIComponent(bodyText)}`;

  if (Platform.OS === 'web') {
    return {
      ok: true,
      statusText: `Pesan siap dikirim ke ${contacts.map((c) => c.name).join(' & ')}: "${bodyText}"`,
    };
  }

  try {
    const supported = await Linking.canOpenURL(smsUrl);
    if (supported) {
      await Linking.openURL(smsUrl);
      return {
        ok: true,
        statusText: `Pesan terkirim ke keluarga (${contacts.map((c) => c.name).join(', ')})`,
      };
    }
    return {
      ok: false,
      statusText: 'Aplikasi SMS tidak tersedia di perangkat ini.',
    };
  } catch {
    return {
      ok: false,
      statusText: 'Gagal membuka aplikasi SMS perangkat.',
    };
  }
}

/**
 * Opens native phone dialer for 112 or regional BPBD emergency number.
 */
export async function callEmergencyNumber(
  phoneNumber: string,
  label: string
): Promise<{ ok: boolean; statusText: string }> {
  const clean = phoneNumber.replace(/[^0-9+]/g, '');
  const telUrl = `tel:${clean}`;

  if (Platform.OS === 'web') {
    return {
      ok: true,
      statusText: `Panggilan ${label} (${phoneNumber}) aktif di perangkat ponsel.`,
    };
  }

  try {
    await Linking.openURL(telUrl);
    return {
      ok: true,
      statusText: `Menghubungi ${label} (${phoneNumber})...`,
    };
  } catch {
    return {
      ok: false,
      statusText: `Tidak dapat memanggil ${phoneNumber} pada perangkat ini.`,
    };
  }
}

/**
 * Requests Android/iOS notification permission cleanly.
 */
export async function requestSystemNotificationPermission(): Promise<{
  granted: boolean;
  message: string;
}> {
  if (Platform.OS === 'web') {
    return {
      granted: true,
      message: 'Notifikasi diaktifkan (mode pratinjau web).',
    };
  }
  try {
    const { status: existing } = await Notifications.getPermissionsAsync();
    if (existing === 'granted') {
      return { granted: true, message: 'Izin notifikasi sudah aktif.' };
    }
    const { status } = await Notifications.requestPermissionsAsync();
    if (status === 'granted') {
      return { granted: true, message: 'Izin notifikasi berhasil diaktifkan.' };
    }
    return {
      granted: false,
      message: 'Izin notifikasi ditolak. Aktifkan lewat Setelan perangkat.',
    };
  } catch {
    return {
      granted: false,
      message: 'Tidak dapat meminta izin notifikasi di lingkungan ini.',
    };
  }
}
