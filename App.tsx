/**
 * AI Assistant App
 * 
 * @format
 */

import React, { useEffect, useRef, useState } from 'react';
import { StatusBar, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { RootNavigator } from './src/navigation';
import { VoiceToTextProvider } from './src/context/VoiceToTextContext';
import { AdProvider } from './src/context/AdContext';
import AdOverlay from './src/components/AdOverlay';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import ErrorModalProvider from './src/components/common/ErrorModalProvider';
import { handleError } from './src/utils/errorHandler';
import { initializeGoogleSignIn } from './src/services/googleAuth.service';
import { checkConnectivity } from './src/config/api.config';
import crashlyticsService from './src/services/crashlytics.service';
import analyticsService from './src/services/analytics.service';
import { SettingsProvider } from './src/context/SettingsContext';

/**
 * Main App Component
 * 
 * Navigation Flow:
 * 1. WelcomeScreen - Initial landing/onboarding
 * 2. HomeScreen - Main dashboard with features
 * 3. SearchScreen - User types message → navigates to Chat
 * 4. ChatScreen - Receives initialMessage, calls API for response
 */
function App() {
  const navigationRef = useRef<any>(null);
  const routeNameRef = useRef<string | undefined>(undefined);
  const [activeRoute, setActiveRoute] = useState('Unknown');

  useEffect(() => {
    // Check API Connectivity
    checkConnectivity();

    // Initialize Crashlytics
    crashlyticsService.initialize().catch((error) => {
      console.error('[App] Failed to initialize Crashlytics:', error);
    });

    // Initialize Analytics
    analyticsService.initialize().catch((error) => {
      console.error('[App] Failed to initialize Analytics:', error);
    });

    // Set up global error handler
    const defaultErrorHandler = ErrorUtils.getGlobalHandler();
    ErrorUtils.setGlobalHandler((error, isFatal) => {
      // 1. Log to Crashlytics
      crashlyticsService.recordError(
        error,
        `Global Handler (Fatal: ${isFatal})`
      );

      // 2. Trigger our premium modal UI if navigation is ready and ErrorModalProvider is mounted
      // Use a timeout to ensure our modal logic doesn't block the native crash report
      setTimeout(() => {
        handleError(error, {
          title: isFatal ? 'Critical Error' : 'Unexpected Error',
          message: error.message || 'The application encountered an unexpected error.'
        });
      }, 100);

      // 3. Call the default error handler (Red Box in dev, native crash in prod)
      // Only call default if isFatal is true, or keep it as is to allow LogBox to show too.
      // Usually, we want the dev to see the technical toast in metro, but user sees the modal.
      defaultErrorHandler(error, isFatal);
    });

    // Initialize Google Sign-In
    initializeGoogleSignIn();

    // Configure status bar for Android edge-to-edge
    if (Platform.OS === 'android') {
      StatusBar.setTranslucent(true);
      StatusBar.setBackgroundColor('transparent');
    }

    return () => {};
  }, []);

  const getActiveRouteName = (state: any): string => {
    if (!state || !state.routes) return 'Unknown';
    let route = state.routes[state.index];
    while (route.state) {
      route = route.state.routes[route.state.index];
    }
    return route.name || 'Unknown';
  };

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ErrorModalProvider>
          <AppContent
            navigationRef={navigationRef}
            activeRoute={activeRoute}
            routeNameRef={routeNameRef}
            setActiveRoute={setActiveRoute}
            getActiveRouteName={getActiveRouteName}
          />
        </ErrorModalProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function AppContent({ navigationRef, activeRoute, routeNameRef, setActiveRoute, getActiveRouteName }: any) {
  const { isDark } = useTheme();

  return (
    <>
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor="transparent"
        translucent={true}
      />
      <NavigationContainer
        ref={navigationRef}
        onReady={() => {
          const state = navigationRef.current?.getRootState();
          if (state) {
            const currentRouteName = getActiveRouteName(state);
            setActiveRoute(currentRouteName);
            routeNameRef.current = currentRouteName;
            console.log('[App] Navigation Ready, Active Route:', currentRouteName);

            // Log initial screen to Crashlytics
            crashlyticsService.log(`App opened on screen: ${currentRouteName}`);
            crashlyticsService.setAttribute('last_screen', currentRouteName);

            // Log to Analytics
            analyticsService.logAppOpen();
            analyticsService.logScreenView(currentRouteName, currentRouteName);
          }
        }}
        onStateChange={(state) => {
          if (!state) return;
          const previousRouteName = routeNameRef.current;
          const currentRouteName = getActiveRouteName(state);

          if (previousRouteName !== currentRouteName) {
            console.log(`[App] Route Changed: ${previousRouteName} -> ${currentRouteName}`);
            setActiveRoute(currentRouteName);
            routeNameRef.current = currentRouteName;

            // Log screen navigation to Crashlytics
            crashlyticsService.log(`Screen navigation: ${previousRouteName} → ${currentRouteName}`);
            crashlyticsService.setAttribute('last_screen', currentRouteName);
            crashlyticsService.setAttribute('previous_screen', previousRouteName || 'none');

            // Log screen view to Analytics
            analyticsService.logScreenView(currentRouteName, currentRouteName);
          }
        }}
      >
        <SettingsProvider>
          <VoiceToTextProvider activeRoute={activeRoute}>
            <AdProvider>
              <RootNavigator />
              <AdOverlay />
            </AdProvider>
          </VoiceToTextProvider>
        </SettingsProvider>
      </NavigationContainer>
    </>
  );
}

export default App;
