import { registerRootComponent } from 'expo';
import App from './App';
import { isAndroidWidgetNativeAvailable } from './src/services/widgetSyncService';

registerRootComponent(App);

// Register native Android Home Screen Widget task handler ONLY when native module is linked
// (prevents Expo Go runtime errors while remaining 100% active in native APK builds).
if (isAndroidWidgetNativeAvailable()) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { registerWidgetTaskHandler } = require('react-native-android-widget');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { widgetTaskHandler } = require('./src/widget/widgetTaskHandler');
    registerWidgetTaskHandler(widgetTaskHandler);
  } catch {
    // Safe fallback if native widget handler fails to register
  }
}
