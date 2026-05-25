/**
 * QUICK EXAMPLE: Add Button Tracking to HomeScreen
 * ==================================================
 * 
 * This example shows how to add Crashlytics tracking to HomeScreen buttons.
 * Follow this pattern for any screen in your app.
 */

// ============================================
// STEP 1: Add Import
// ============================================

// Add this import at the top of HomeScreen.tsx:
// import { TrackedTouchableOpacity, logButtonPress } from '../components/TrackedButtons';

// ============================================
// STEP 2: Replace TouchableOpacity Components
// ============================================

/*
// BEFORE - Regular button:
<TouchableOpacity
  onPress={() => navigation.navigate('Chat')}
  style={styles.featureCard}
>
  <Text>AI Chat</Text>
</TouchableOpacity>

// AFTER - Tracked button:
<TrackedTouchableOpacity
  trackingName="ai_chat_card"
  trackingContext="home_screen"
  onPress={() => navigation.navigate('Chat')}
  style={styles.featureCard}
>
  <Text>AI Chat</Text>
</TrackedTouchableOpacity>
*/

// ============================================
// STEP 3: Track All Feature Cards
// ============================================

/*
// Quick Answer Card
<TrackedTouchableOpacity
  trackingName="quick_answer_card"
  trackingContext="home_screen"
  onPress={() => navigation.navigate('QuickAnswer')}
  style={styles.featureCard}
>
  <Text>Quick Answer</Text>
</TrackedTouchableOpacity>

// Summarize Card
<TrackedTouchableOpacity
  trackingName="summarize_card"
  trackingContext="home_screen"
  onPress={() => navigation.navigate('Summarize')}
  style={styles.featureCard}
>
  <Text>Summarize</Text>
</TrackedTouchableOpacity>

// Grammar Check Card
<TrackedTouchableOpacity
  trackingName="grammar_check_card"
  trackingContext="home_screen"
  onPress={() => navigation.navigate('GrammarCheck')}
  style={styles.featureCard}
>
  <Text>Grammar Check</Text>
</TrackedTouchableOpacity>

// Translator Card
<TrackedTouchableOpacity
  trackingName="translator_card"
  trackingContext="home_screen"
  onPress={() => navigation.navigate('Translator')}
  style={styles.featureCard}
>
  <Text>Translator</Text>
</TrackedTouchableOpacity>

// Cooking Card
<TrackedTouchableOpacity
  trackingName="cooking_card"
  trackingContext="home_screen"
  onPress={() => navigation.navigate('Cooking')}
  style={styles.featureCard}
>
  <Text>Cooking</Text>
</TrackedTouchableOpacity>
*/

// ============================================
// STEP 4: Track Header Buttons
// ============================================

/*
// Settings Button
<TrackedTouchableOpacity
  trackingName="settings_button"
  trackingContext="home_header"
  onPress={() => navigation.navigate('Settings')}
  style={styles.headerButton}
>
  <Icon name="settings" size={24} />
</TrackedTouchableOpacity>

// Profile Button
<TrackedTouchableOpacity
  trackingName="profile_button"
  trackingContext="home_header"
  onPress={() => navigation.navigate('Profile')}
  style={styles.headerButton}
>
  <Icon name="user" size={24} />
</TrackedTouchableOpacity>

// Credits Button
<TrackedTouchableOpacity
  trackingName="credits_button"
  trackingContext="home_header"
  onPress={() => navigation.navigate('Credits')}
  style={styles.headerButton}
>
  <Text>💰</Text>
</TrackedTouchableOpacity>
*/

// ============================================
// ALTERNATIVE: Use logButtonPress in Handlers
// ============================================

/*
// If you have complex handlers:
const handleNavigateToChat = () => {
  logButtonPress('ai_chat_card', 'home_screen');

  // Any pre-navigation logic
  console.log('Navigating to chat...');

  navigation.navigate('Chat');
};

// Then use regular TouchableOpacity:
<TouchableOpacity onPress={handleNavigateToChat} style={styles.featureCard}>
  <Text>AI Chat</Text>
</TouchableOpacity>
*/

// ============================================
// COMPLETE EXAMPLE: HomeScreen with Tracking
// ============================================

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { TrackedTouchableOpacity } from './src/components/TrackedButtons';
import Icon from 'react-native-vector-icons/FontAwesome';

const HomeScreen = ({ navigation }) => {
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>AI Assistant</Text>

        <View style={styles.headerButtons}>
          <TrackedTouchableOpacity
            trackingName="credits_button"
            trackingContext="home_header"
            onPress={() => navigation.navigate('Credits')}
            style={styles.headerButton}
          >
            <Text>💰 100</Text>
          </TrackedTouchableOpacity>

          <TrackedTouchableOpacity
            trackingName="settings_button"
            trackingContext="home_header"
            onPress={() => navigation.navigate('Settings')}
            style={styles.headerButton}
          >
            <Icon name="cog" size={24} />
          </TrackedTouchableOpacity>
        </View>
      </View>

      {/* Feature Cards */}
      <ScrollView style={styles.content}>
        <TrackedTouchableOpacity
          trackingName="ai_chat_card"
          trackingContext="home_screen"
          onPress={() => navigation.navigate('Chat')}
          style={styles.featureCard}
        >
          <Icon name="comments" size={40} />
          <Text style={styles.cardTitle}>AI Chat</Text>
          <Text style={styles.cardDesc}>Chat with AI assistant</Text>
        </TrackedTouchableOpacity>

        <TrackedTouchableOpacity
          trackingName="quick_answer_card"
          trackingContext="home_screen"
          onPress={() => navigation.navigate('QuickAnswer')}
          style={styles.featureCard}
        >
          <Icon name="bolt" size={40} />
          <Text style={styles.cardTitle}>Quick Answer</Text>
          <Text style={styles.cardDesc}>Get instant answers</Text>
        </TrackedTouchableOpacity>

        <TrackedTouchableOpacity
          trackingName="summarize_card"
          trackingContext="home_screen"
          onPress={() => navigation.navigate('Summarize')}
          style={styles.featureCard}
        >
          <Icon name="file-text" size={40} />
          <Text style={styles.cardTitle}>Summarize</Text>
          <Text style={styles.cardDesc}>Summarize long text</Text>
        </TrackedTouchableOpacity>

        {/* Add more feature cards as needed */}
      </ScrollView>
    </View>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  headerButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  featureCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 12,
  },
  cardDesc: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
});

export default HomeScreen;

// ============================================
// What Gets Logged to Crashlytics:
// ============================================

/*
When user opens HomeScreen:
  ✅ "App opened on screen: Home"
  ✅ Attribute: last_screen = "Home"

When user presses AI Chat card:
  ✅ "Button pressed: ai_chat_card (home_screen)"
  ✅ Attribute: last_button_pressed = "ai_chat_card"

When user navigates to Chat screen:
  ✅ "Screen navigation: Home → Chat"
  ✅ Attribute: last_screen = "Chat"
  ✅ Attribute: previous_screen = "Home"

When user presses Settings:
  ✅ "Button pressed: settings_button (home_header)"
  ✅ Attribute: last_button_pressed = "settings_button"

Firebase Console will show:
  - Complete user journey
  - Which buttons were pressed
  - Navigation flow
  - Context for any errors
*/

// ============================================
// Next Steps:
// ============================================

/*
1. Apply this pattern to all your screens:
   - HomeScreen.tsx ← Start here
   - ChatScreen.tsx
   - QuickAnswerScreen.tsx
   - SummarizeScreen.tsx
   - SettingsScreen.tsx
   - etc.

2. Focus on important buttons:
   - Navigation buttons
   - Submit/Send buttons
   - Action buttons
   - Settings/Configuration

3. Test your tracking:
   - Press various buttons
   - Check Firebase Console after 1-2 minutes
   - Verify logs appear correctly

4. View in Firebase:
   - Go to Crashlytics
   - Click on any error/non-fatal
   - Check "Logs" and "Keys" sections
   - See the complete user flow!
*/
