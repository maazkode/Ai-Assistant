import React, { useState, useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { getAuth, onAuthStateChanged } from '@react-native-firebase/auth';
import type { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { RootStackParamList } from './types';
import { ROUTES } from './routes';

// Screens
import WelcomeScreen from '../screens/WelcomeScreen';
import HomeScreen from '../screens/HomeScreen';
import SearchScreen from '../screens/SearchScreen';
import ChatScreen from '../screens/ChatScreen';
import CookingChatScreen from '../screens/CookingChatScreen';
import RewriteScreen from '../screens/RewriteScreen';
import ExplainScreen from '../screens/ExplainScreen';
import BrainstormScreen from '../screens/BrainstormScreen';
import GrammarCheckScreen from '../screens/GrammarCheckScreen';
import LifeAdviceScreen from '../screens/LifeAdviceScreen';
import RecommendationsScreen from '../screens/RecommendationsScreen';
import CodeHelperScreen from '../screens/CodeHelperScreen';
import TranslateScreen from '../screens/TranslateScreen';
import TravelItineraryScreen from '../screens/TravelItineraryScreen';
import TravelDayDetailScreen from '../screens/TravelDayDetailScreen';
import RecommendationDetailScreen from '../screens/RecommendationDetailScreen';
import SettingsScreen from '../screens/SettingsScreen';
import QuickAnswerScreen from '../screens/QuickAnswerScreen';
import SummarizeScreen from '../screens/SummarizeScreen';
import CreditsScreen from '../screens/CreditsScreen';
import PremiumPaywallScreen from '../screens/PremiumPaywallScreen';

import { View, ActivityIndicator } from 'react-native';
import usePushNotification from '../hooks/usePushNotification';
import SplashLoading from '../components/SplashLoading';

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigator: React.FC = () => {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);

  const {
    getFCMToken,
    requestUserPermission,
  } = usePushNotification();

  function handleAuthStateChanged(user: FirebaseAuthTypes.User | null) {
    setUser(user);
    if (initializing) setInitializing(false);
  }

  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, handleAuthStateChanged);

    const initNotifications = async () => {
      // ✅ FIXED LINE (TypeScript-safe Promise)
      await new Promise<void>((resolve) => setTimeout(resolve, 3000));

      try {
        await requestUserPermission();
        await getFCMToken();
      } catch (e) {
        console.error('Notification init failed:', e);
      }
    };

    initNotifications();

    return () => unsubscribe();
  }, [getFCMToken, requestUserPermission]);

  if (initializing) {
    return <SplashLoading />;
  }

  return (
    <Stack.Navigator
      initialRouteName={user ? ROUTES.HOME : ROUTES.WELCOME}
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        gestureEnabled: true,
      }}
    >
      <Stack.Screen name={ROUTES.WELCOME} component={WelcomeScreen} />
      <Stack.Screen name={ROUTES.HOME} component={HomeScreen} />
      <Stack.Screen name={ROUTES.SEARCH} component={SearchScreen} />
      <Stack.Screen name={ROUTES.CHAT} component={ChatScreen} />
      <Stack.Screen name={ROUTES.COOKING_CHAT} component={CookingChatScreen} />
      <Stack.Screen name={ROUTES.REWRITE} component={RewriteScreen} />
      <Stack.Screen name={ROUTES.EXPLAIN} component={ExplainScreen} />
      <Stack.Screen name={ROUTES.BRAINSTORM} component={BrainstormScreen} />
      <Stack.Screen name={ROUTES.GRAMMAR_CHECK} component={GrammarCheckScreen} />
      <Stack.Screen name={ROUTES.LIFE_ADVICE} component={LifeAdviceScreen} />
      <Stack.Screen name={ROUTES.RECOMMENDATIONS} component={RecommendationsScreen} />
      <Stack.Screen name={ROUTES.CODE_HELPER} component={CodeHelperScreen} />
      <Stack.Screen name={ROUTES.TRANSLATE} component={TranslateScreen} />
      <Stack.Screen name={ROUTES.TRAVEL_ITINERARY} component={TravelItineraryScreen} />
      <Stack.Screen name={ROUTES.TRAVEL_DAY_DETAIL} component={TravelDayDetailScreen} />
      <Stack.Screen name={ROUTES.RECOMMENDATION_DETAIL} component={RecommendationDetailScreen} />
      <Stack.Screen name={ROUTES.SETTINGS} component={SettingsScreen} />
      <Stack.Screen name={ROUTES.QUICK_ANSWER} component={QuickAnswerScreen} />
      <Stack.Screen name={ROUTES.SUMMARIZE} component={SummarizeScreen} />
      <Stack.Screen name={ROUTES.CREDITS} component={CreditsScreen} />
      <Stack.Screen name={ROUTES.PREMIUM_PAYWALL} component={PremiumPaywallScreen} />
    </Stack.Navigator>
  );
};

export default RootNavigator;