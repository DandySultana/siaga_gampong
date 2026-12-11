import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Poppins_600SemiBold, Poppins_700Bold } from '@expo-google-fonts/poppins';
import { Lato_400Regular, Lato_700Bold } from '@expo-google-fonts/lato';
import { SourceCodePro_500Medium } from '@expo-google-fonts/source-code-pro';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useApp } from './src/context/AppContext';
import { DetailScreen } from './src/screens/DetailScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { PreviewHubScreen } from './src/screens/PreviewHubScreen';
import { SelectRegionScreen } from './src/screens/SelectRegionScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { Colors, Typography } from './src/theme/tokens';
import { HazardCardData } from './src/types/geohazard';

type ActiveRoute =
  | { name: 'select_region' }
  | { name: 'home' }
  | { name: 'detail'; hazard: HazardCardData }
  | { name: 'settings' }
  | { name: 'preview_hub' };

const AppRouter: React.FC = () => {
  const { isHydrated, settings, stopAudio } = useApp();
  const [route, setRoute] = useState<ActiveRoute>({ name: 'select_region' });
  const [initializedRoute, setInitializedRoute] = useState(false);

  useEffect(() => {
    if (isHydrated && !initializedRoute) {
      setRoute(settings.selectedRegionId ? { name: 'home' } : { name: 'select_region' });
      setInitializedRoute(true);
    }
  }, [isHydrated, initializedRoute, settings.selectedRegionId]);

  const navigate = (next: ActiveRoute) => {
    stopAudio();
    setRoute(next);
  };

  if (!isHydrated || !initializedRoute) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
        <Text style={styles.splashText}>Menyiapkan Siaga Gampong...</Text>
      </View>
    );
  }

  const content = (() => {
    switch (route.name) {
      case 'select_region':
        return <SelectRegionScreen onSaved={() => navigate({ name: 'home' })} />;
      case 'home':
        return (
          <HomeScreen
            onOpenDetail={(hazard) => navigate({ name: 'detail', hazard })}
            onOpenSettings={() => navigate({ name: 'settings' })}
            onOpenPreviewHub={() => navigate({ name: 'preview_hub' })}
            onChangeRegion={() => navigate({ name: 'select_region' })}
          />
        );
      case 'detail':
        return (
          <DetailScreen
            hazard={route.hazard}
            onBack={() => navigate({ name: 'home' })}
          />
        );
      case 'settings':
        return (
          <SettingsScreen
            onBack={() => navigate({ name: 'home' })}
            onChangeRegion={() => navigate({ name: 'select_region' })}
            onOpenPreviewHub={() => navigate({ name: 'preview_hub' })}
          />
        );
      case 'preview_hub':
        return <PreviewHubScreen onBack={() => navigate({ name: 'home' })} />;
    }
  })();

  // Keep a clean mobile-width container when previewed on desktop web browsers
  if (Platform.OS === 'web') {
    return (
      <View style={styles.webBackdrop}>
        <View style={styles.webPhoneShell}>{content}</View>
      </View>
    );
  }

  return <View style={styles.nativeContainer}>{content}</View>;
};

export default function App() {
  const [fontsLoaded] = useFonts({
    Poppins_600SemiBold,
    Poppins_700Bold,
    Lato_400Regular,
    Lato_700Bold,
    SourceCodePro_500Medium,
  });

  if (!fontsLoaded) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="dark" />
        <AppRouter />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  nativeContainer: {
    flex: 1,
    backgroundColor: Colors.light.surface,
  },
  webBackdrop: {
    flex: 1,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  webPhoneShell: {
    flex: 1,
    width: '100%',
    maxWidth: 420,
    backgroundColor: Colors.light.surface,
    shadowColor: '#000000',
    shadowOpacity: 0.08,
    shadowRadius: 20,
    overflow: 'hidden',
  },
  splash: {
    flex: 1,
    backgroundColor: Colors.light.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  splashText: {
    ...Typography.bodyMd,
    color: Colors.light.onSurfaceVariant,
  },
});
