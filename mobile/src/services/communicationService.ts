import { Linking, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { FamilyContact } from '../types/geohazard';

/**
 * Normalizes an Indonesian/international phone number to E.164 digits-only format for WhatsApp.
 * Examples:
 * - "0812-3456-7890" -> "6281234567890"
 * - "+62 812 3456 7890" -> "6281234567890"
 * - "6281234567890" -> "6281234567890"
 */
export function normalizePhoneForWhatsApp(rawPhone: string): string | null {
  const digits = rawPhone.replace(/[^0-9]/g, '');
  if (digits.length < 9) return null;
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('62')) {
    return digits;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

/**
 * Opens the native SMS composer pre-filled with family phone numbers and message.
 * Uses `smsto:` on Android so Android directly launches the SMS app (not WhatsApp).
 * Works offline over cellular SMS — critical when internet/data fails during emergencies.
 */
export async function sendFamilySms(
  contacts: FamilyContact[],
  bodyText: string
): Promise<{ ok: boolean; needsContacts?: boolean; statusText: string }> {
  const phones = contacts
    .map((c) => c.phone.replace(/[^0-9+]/g, ''))
    .filter((p) => p.replace(/[^0-9]/g, '').length >= 9);

  if (phones.length === 0) {
    return {
      ok: false,
      needsContacts: true,
      statusText: 'Belum ada kontak keluarga. Tambahkan nomor HP asli keluarga terlebih dahulu.',
    };
  }

  const recipientStr = Platform.OS === 'android' ? phones.join(';') : phones.join(',');
  const separator = Platform.OS === 'ios' ? '&' : '?';
  const primarySmsUrl =
    Platform.OS === 'android'
      ? `smsto:${recipientStr}?body=${encodeURIComponent(bodyText)}`
      : `sms:${recipientStr}${separator}body=${encodeURIComponent(bodyText)}`;
  const fallbackSmsUrl = `sms:${phones[0]}?body=${encodeURIComponent(bodyText)}`;

  if (Platform.OS === 'web') {
    return {
      ok: true,
      statusText: `Pesan SMS siap dikirim ke ${contacts.map((c) => c.name).join(' & ')}: "${bodyText}"`,
    };
  }

  try {
    await Linking.openURL(primarySmsUrl);
    return {
      ok: true,
      statusText: `Membuka SMS ke keluarga (${contacts.map((c) => c.name).join(', ')})`,
    };
  } catch {
    try {
      await Linking.openURL(fallbackSmsUrl);
      return {
        ok: true,
        statusText: `Membuka SMS ke ${contacts[0].name}`,
      };
    } catch {
      return {
        ok: false,
        statusText: 'Gagal membuka aplikasi SMS di perangkat ini.',
      };
    }
  }
}

/**
 * Opens WhatsApp chat directly to the primary (or specified) family contact with pre-filled message.
 * Automatically converts Indonesian numbers ("08...") to international "628..." format required by WhatsApp.
 */
export async function sendFamilyWhatsApp(
  contacts: FamilyContact[],
  bodyText: string
): Promise<{ ok: boolean; needsContacts?: boolean; statusText: string }> {
  const target = contacts.find((c) => normalizePhoneForWhatsApp(c.phone) !== null);
  if (!target) {
    return {
      ok: false,
      needsContacts: true,
      statusText:
        'Belum ada nomor HP valid di Keluarga. Tambahkan nomor WhatsApp asli keluarga terlebih dahulu.',
    };
  }

  const waDigits = normalizePhoneForWhatsApp(target.phone)!;
  const waWebUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(bodyText)}`;
  const waAppUrl = `whatsapp://send?phone=${waDigits}&text=${encodeURIComponent(bodyText)}`;

  if (Platform.OS === 'web') {
    return {
      ok: true,
      statusText: `WhatsApp siap dikirim ke ${target.name} (+${waDigits}): "${bodyText}"`,
    };
  }

  try {
    await Linking.openURL(waAppUrl);
    return {
      ok: true,
      statusText: `Membuka WhatsApp ke ${target.name}`,
    };
  } catch {
    try {
      await Linking.openURL(waWebUrl);
      return {
        ok: true,
        statusText: `Membuka WhatsApp ke ${target.name}`,
      };
    } catch {
      return {
        ok: false,
        statusText: 'WhatsApp tidak tersedia di HP ini. Gunakan tombol SMS.',
      };
    }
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
