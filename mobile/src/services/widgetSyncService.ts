import React from 'react';
import { NativeModules, Platform, TurboModuleRegistry } from 'react-native';
import { RegionGeohazardSummary } from '../types/geohazard';

/**
 * Checks safely whether the native AndroidWidget module is linked in this binary.
 * Returns false in Web, iOS, and Expo Go (which does not include custom native widgets),
 * and true in native Android Development Builds / APK builds (after `expo prebuild`).
 */
export function isAndroidWidgetNativeAvailable(): boolean {
  if (Platform.OS !== 'android') {
    return false;
  }
  try {
    const turbo = TurboModuleRegistry.get('AndroidWidget');
    if (turbo) return true;
  } catch {
    // TurboModule not registered
  }
  return Boolean(NativeModules?.AndroidWidget);
}

/**
 * Pushes latest region summary to the native Android Home Screen Widget
 * (react-native-android-widget). Safe no-op on Web, iOS, and Expo Go.
 */
export async function syncAndroidHomeWidget(summary: RegionGeohazardSummary): Promise<void> {
  if (!isAndroidWidgetNativeAvailable()) {
    return;
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { requestWidgetUpdate } = require('react-native-android-widget');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { SiagaGampongWidget } = require('../widget/SiagaGampongWidget');

    await requestWidgetUpdate({
      widgetName: 'SiagaGampongWidget',
      renderWidget: () => React.createElement(SiagaGampongWidget, { summary }),
      widgetNotFound: () => {
        // Widget not added to home screen yet — silently ignore
      },
    });
  } catch {
    // Ignore native widget sync errors gracefully
  }
}

/**
 * Prompts Android launcher to pin SiagaGampongWidget onto the user's Home Screen.
 */
export async function pinAndroidHomeWidget(): Promise<{ pinned: boolean; message: string }> {
  if (Platform.OS !== 'android') {
    return {
      pinned: false,
      message:
        'Widget native Android aktif saat aplikasi dibuild ke perangkat Android (APK / Development Build). Anda tetap bisa mencoba tombol putar suara langsung pada pratinjau di atas!',
    };
  }

  if (!isAndroidWidgetNativeAvailable()) {
    return {
      pinned: false,
      message:
        'Anda sedang menjalankan di Expo Go. Widget Layar Utama Android asli aktif setelah build APK/Development Build (npx expo run:android), lalu tahan layar utama → Widget → Siaga Gampong.',
    };
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { requestPinWidget } = require('react-native-android-widget');
    await requestPinWidget({ widgetName: 'SiagaGampongWidget' });
    return {
      pinned: true,
      message: 'Permintaan pemasangan Widget Siaga Gampong telah dikirim ke layar utama Android.',
    };
  } catch {
    return {
      pinned: false,
      message:
        'Launcher Android Anda tidak mendukung pemasangan otomatis. Tahan layar utama → Widget → pilih Siaga Gampong.',
    };
  }
}
