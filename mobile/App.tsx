import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Poppins_600SemiBold, Poppins_700Bold } from '@expo-google-fonts/poppins';
import { Lato_400Regular, Lato_700Bold } from '@expo-google-fonts/lato';
import { SourceCodePro_500Medium } from '@expo-google-fonts/source-code-pro';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MorphScreen } from './src/components/MorphPrimitives';
import { AppProvider, useApp } from './src/context/AppContext';
import { DetailScreen } from './src/screens/DetailScreen';
import { ElderlyEmergencyScreen } from './src/screens/ElderlyEmergencyScreen';
import { ElderlyGuideScreen } from './src/screens/ElderlyGuideScreen';
import { ElderlyHomeScreen } from './src/screens/ElderlyHomeScreen';
import { ElderlySetupScreen } from './src/screens/ElderlySetupScreen';
import { ElderlyWidgetScreen } from './src/screens/ElderlyWidgetScreen';
import { EmergencyBagScreen } from './src/screens/EmergencyBagScreen';
import { EmergencyScreen } from './src/screens/EmergencyScreen';
import { FamilyContactsScreen } from './src/screens/FamilyContactsScreen';
import { GuideScreen } from './src/screens/GuideScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { PermissionSetupScreen } from './src/screens/PermissionSetupScreen';
import { SelectAgeScreen } from './src/screens/SelectAgeScreen';
import { SelectLanguageScreen } from './src/screens/SelectLanguageScreen';
import { SelectRegionScreen } from './src/screens/SelectRegionScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { WelcomeScreen } from './src/screens/WelcomeScreen';
import { WidgetHubScreen } from './src/screens/WidgetHubScreen';
import { Palette, Typography } from './src/theme/tokens';
import { HazardCardData } from './src/types/geohazard';

type ActiveRoute =
  | { name: 'welcome' }
  | { name: 'select_age' }
  | { name: 'onboarding_region' }
  | { name: 'onboarding_language' }
  | { name: 'onboarding_permissions' }
  | { name: 'elderly_setup' }
  | { name: 'home' }
  | { name: 'change_region' }
  | { name: 'guide' }
  | { name: 'emergency' }
  | { name: 'family'; returnTo: 'emergency' | 'elderly_emergency' | 'settings' }
  | { name: 'emergency_bag' }
  | { name: 'settings' }
  | { name: 'permission_check' }
  | { name: 'widget_hub' }
  | { name: 'detail'; hazard: HazardCardData; returnTo: 'home' | 'emergency_bag' }
  | { name: 'elderly_home' }
  | { name: 'elderly_guide' }
  | { name: 'elderly_emergency' }
  | { name: 'elderly_settings' }
  | { name: 'elderly_widget' };

const DARK_ROUTES: Set<ActiveRoute['name']> = new Set([
  'welcome',
  'onboarding_permissions',
  'permission_check',
  'elderly_setup',
  'elderly_home',
  'elderly_guide',
  'elderly_emergency',
  'elderly_settings',
  'elderly_widget',
  'guide',
  'emergency',
  'settings',
  'widget_hub',
]);

const AppRouter: React.FC = () => {
  const { isHydrated, settings, setUserMode, stopAudio } = useApp();
  const [route, setRoute] = useState<ActiveRoute>({ name: 'welcome' });
  const [initializedRoute, setInitializedRoute] = useState(false);

  useEffect(() => {
    if (isHydrated && !initializedRoute) {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        const preview = new URLSearchParams(window.location.search).get('screen');
        if (preview === 'select_age') {
          setRoute({ name: 'select_age' });
          setInitializedRoute(true);
          return;
        }
        if (preview === 'onboarding_language') {
          setRoute({ name: 'onboarding_language' });
          setInitializedRoute(true);
          return;
        }
        if (preview === 'home') {
          setRoute({ name: 'home' });
          setInitializedRoute(true);
          return;
        }
      }
      if (settings.hasCompletedOnboarding) {
        setRoute(
          settings.userMode === 'lansia'
            ? { name: 'elderly_home' }
            : { name: 'home' }
        );
      } else {
        setRoute({ name: 'welcome' });
      }
      setInitializedRoute(true);
    }
  }, [isHydrated, initializedRoute, settings.hasCompletedOnboarding, settings.userMode]);

  const navigate = useCallback(
    (next: ActiveRoute) => {
      stopAudio();
      setRoute(next);
    },
    [stopAudio]
  );

  // Android hardware back button handling following Flow chart aplikasi.jpeg
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      switch (route.name) {
        case 'welcome':
        case 'home':
        case 'elderly_home':
          return false;
        case 'select_age':
          navigate({ name: 'welcome' });
          return true;
        case 'onboarding_region':
        case 'elderly_setup':
          navigate({ name: 'select_age' });
          return true;
        case 'onboarding_language':
          navigate({ name: 'onboarding_region' });
          return true;
        case 'onboarding_permissions':
          navigate({ name: 'onboarding_language' });
          return true;
        case 'change_region':
        case 'guide':
        case 'emergency':
        case 'emergency_bag':
        case 'settings':
        case 'widget_hub':
          navigate({ name: 'home' });
          return true;
        case 'family':
          navigate({ name: route.returnTo });
          return true;
        case 'permission_check':
          navigate({ name: 'settings' });
          return true;
        case 'detail':
          navigate({ name: route.returnTo });
          return true;
        case 'elderly_guide':
        case 'elderly_emergency':
        case 'elderly_settings':
          navigate({ name: 'elderly_home' });
          return true;
        case 'elderly_widget':
          navigate({ name: 'elderly_settings' });
          return true;
      }
    });
    return () => sub.remove();
  }, [route, navigate]);

  if (!isHydrated || !initializedRoute) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color={Palette.white} />
        <Text style={styles.splashText}>Menyiapkan Siaga Gampong...</Text>
      </View>
    );
  }

  const isDarkScreen = DARK_ROUTES.has(route.name);

  const screenElement = (() => {
    switch (route.name) {
      case 'welcome':
        return <WelcomeScreen onStart={() => navigate({ name: 'select_age' })} />;

      case 'select_age':
        return (
          <SelectAgeScreen
            onSelectMode={async (mode) => {
              await setUserMode(mode);
              if (mode === 'lansia') {
                navigate({ name: 'elderly_setup' });
              } else {
                navigate({ name: 'onboarding_region' });
              }
            }}
          />
        );

      case 'onboarding_region':
        return (
          <SelectRegionScreen
            onBack={() => navigate({ name: 'select_age' })}
            onNext={() => navigate({ name: 'onboarding_language' })}
            submitLabel="Lanjut"
          />
        );

      case 'onboarding_language':
        return (
          <SelectLanguageScreen
            onBack={() => navigate({ name: 'onboarding_region' })}
            onNext={() => navigate({ name: 'onboarding_permissions' })}
          />
        );

      case 'onboarding_permissions':
        return (
          <PermissionSetupScreen
            onBack={() => navigate({ name: 'onboarding_language' })}
            onDone={() => navigate({ name: 'home' })}
          />
        );

      case 'elderly_setup':
        return (
          <ElderlySetupScreen
            onBack={() => navigate({ name: 'select_age' })}
            onFinish={() => navigate({ name: 'elderly_home' })}
          />
        );

      case 'home':
        return (
          <HomeScreen
            onChangeRegion={() => navigate({ name: 'change_region' })}
            onOpenSettings={() => navigate({ name: 'settings' })}
            onOpenGuide={() => navigate({ name: 'guide' })}
            onOpenEmergency={() => navigate({ name: 'emergency' })}
            onOpenEmergencyBag={() => navigate({ name: 'emergency_bag' })}
            onOpenWidgetHub={() => navigate({ name: 'widget_hub' })}
            onOpenDetail={(hazard) =>
              navigate({ name: 'detail', hazard, returnTo: 'home' })
            }
          />
        );

      case 'change_region':
        return (
          <SelectRegionScreen
            onBack={() => navigate({ name: 'home' })}
            onNext={() => navigate({ name: 'home' })}
            submitLabel="Simpan daerah"
          />
        );

      case 'guide':
        return <GuideScreen onBack={() => navigate({ name: 'home' })} />;

      case 'emergency':
        return (
          <EmergencyScreen
            onBack={() => navigate({ name: 'home' })}
            onOpenFamily={() => navigate({ name: 'family', returnTo: 'emergency' })}
          />
        );

      case 'family':
        return (
          <FamilyContactsScreen
            onBack={() => navigate({ name: route.returnTo })}
          />
        );

      case 'emergency_bag':
        return (
          <EmergencyBagScreen
            onBack={() => navigate({ name: 'home' })}
            onOpenDetail={(hazard) =>
              navigate({ name: 'detail', hazard, returnTo: 'emergency_bag' })
            }
          />
        );

      case 'settings':
        return (
          <SettingsScreen
            onBack={() => navigate({ name: 'home' })}
            onOpenPermissionCheck={() => navigate({ name: 'permission_check' })}
            onOpenFamily={() => navigate({ name: 'family', returnTo: 'settings' })}
            onSwitchToElderly={async () => {
              await setUserMode('lansia');
              navigate({ name: 'elderly_home' });
            }}
          />
        );

      case 'permission_check':
        return (
          <PermissionSetupScreen
            isCheckMode
            onBack={() => navigate({ name: 'settings' })}
            onDone={() => navigate({ name: 'settings' })}
          />
        );

      case 'widget_hub':
        return <WidgetHubScreen onBack={() => navigate({ name: 'home' })} />;

      case 'detail':
        return (
          <DetailScreen
            hazard={route.hazard}
            onBack={() => navigate({ name: route.returnTo })}
          />
        );

      case 'elderly_home':
        return (
          <ElderlyHomeScreen
            onOpenSettings={() => navigate({ name: 'elderly_settings' })}
            onOpenEmergency={() => navigate({ name: 'elderly_emergency' })}
            onOpenGuide={() => navigate({ name: 'elderly_guide' })}
          />
        );

      case 'elderly_guide':
        return (
          <ElderlyGuideScreen
            onBack={() => navigate({ name: 'elderly_home' })}
          />
        );

      case 'elderly_emergency':
        return (
          <ElderlyEmergencyScreen
            onBack={() => navigate({ name: 'elderly_home' })}
            onOpenFamily={() =>
              navigate({ name: 'family', returnTo: 'elderly_emergency' })
            }
          />
        );

      case 'elderly_settings':
        return (
          <ElderlySetupScreen
            isSettingsMode
            onBack={() => navigate({ name: 'elderly_home' })}
            onFinish={() => navigate({ name: 'elderly_home' })}
            onOpenElderlyWidget={() => navigate({ name: 'elderly_widget' })}
            onSwitchToReguler={async () => {
              await setUserMode('reguler');
              navigate({ name: 'home' });
            }}
          />
        );

      case 'elderly_widget':
        return (
          <ElderlyWidgetScreen
            onBack={() => navigate({ name: 'elderly_settings' })}
          />
        );
    }
  })();

  const routeKey =
    route.name === 'detail' ? `detail_${route.hazard.id}` : route.name;

  const morphedContent = (
    <>
      <StatusBar style={isDarkScreen ? 'light' : 'dark'} />
      <MorphScreen key={routeKey}>{screenElement}</MorphScreen>
    </>
  );

  if (Platform.OS === 'web') {
    return (
      <View style={styles.webBackdrop}>
        <View
          style={[
            styles.webPhoneShell,
            { backgroundColor: isDarkScreen ? Palette.navyBg : Palette.iceBg },
          ]}
        >
          {morphedContent}
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.nativeContainer,
        { backgroundColor: isDarkScreen ? Palette.navyBg : Palette.iceBg },
      ]}
    >
      {morphedContent}
    </View>
  );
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
        <ActivityIndicator size="large" color={Palette.white} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <AppProvider>
        <AppRouter />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  nativeContainer: {
    flex: 1,
  },
  webBackdrop: {
    flex: 1,
    backgroundColor: '#04091B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  webPhoneShell: {
    flex: 1,
    width: '100%',
    maxWidth: 420,
    shadowColor: '#000000',
    shadowOpacity: 0.35,
    shadowRadius: 28,
    overflow: 'hidden',
  },
  splash: {
    flex: 1,
    backgroundColor: Palette.navyBg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  splashText: {
    ...Typography.bodyMd,
    color: 'rgba(219, 234, 254, 0.85)',
  },
});
