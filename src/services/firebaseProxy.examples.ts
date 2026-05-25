/**
 * Firebase Proxy Service - Usage Examples
 * 
 * This file demonstrates how to use the Firebase Proxy Service
 * in your React Native components.
 */

import {
    getUserProfile,
    getUsers,
    createUser,
    updateUser,
    checkProxyHealth,
    PROXY_CONFIG
} from '@/services/firebaseProxy.service';

// ============================================
// EXAMPLE 1: Fetch User Profile on Login
// ============================================

export const handleUserLogin = async (uid: string) => {
    try {
        console.log('Fetching user profile...');

        // Check if proxy is healthy first (optional)
        const isHealthy = await checkProxyHealth();
        if (!isHealthy) {
            throw new Error('Proxy service is not available');
        }

        // Fetch user profile
        const profile = await getUserProfile(uid);

        if (profile) {
            console.log('User profile loaded:', {
                uid: profile.uid,
                email: profile.email,
                freeCredits: profile.credits.free,
                paidCredits: profile.credits.paid,
            });

            return profile;
        } else {
            // User doesn't exist, create one
            console.log('User profile not found, creating new user...');
            const newUser = await createUser(uid, 'user@example.com');
            return newUser;
        }
    } catch (error: any) {
        console.log('Failed to load user profile:', error.message);

        // Handle specific error cases
        if (error.message.includes('not found')) {
            // User doesn't exist yet
            console.log('Creating new user profile...');
            return await createUser(uid);
        }

        throw error;
    }
};

// ============================================
// EXAMPLE 2: Fetch All Users (Admin Panel)
// ============================================

export const loadAllUsers = async () => {
    try {
        console.log('Fetching all users from Firestore...');

        const users = await getUsers();

        console.log(`Loaded ${users.length} users`);

        // Process users
        const usersWithTotalCredits = users.map(user => ({
            ...user,
            totalCredits: user.credits.free + user.credits.paid,
        }));

        // Sort by total credits (highest first)
        usersWithTotalCredits.sort((a, b) => b.totalCredits - a.totalCredits);

        return usersWithTotalCredits;
    } catch (error: any) {
        console.log('Failed to load users:', error.message);
        throw error;
    }
};

// ============================================
// EXAMPLE 3: Create User on First Sign Up
// ============================================

export const handleFirstTimeSignUp = async (
    uid: string,
    email: string
) => {
    try {
        console.log('Creating new user account...');

        const newUser = await createUser(uid, email, {
            free: 2, // Welcome bonus: 2 free credits
            paid: 0,
        });

        console.log('New user created successfully:', newUser);

        // You can add welcome email or notification here

        return newUser;
    } catch (error: any) {
        console.log('Failed to create user:', error.message);

        if (error.message.includes('already exists')) {
            // User already exists, fetch existing profile
            console.log('User already exists, fetching profile...');
            return await getUserProfile(uid);
        }

        throw error;
    }
};

// ============================================
// EXAMPLE 4: Update User Credits After Purchase
// ============================================

export const handleCreditsPurchase = async (
    uid: string,
    creditsToPurchase: number
) => {
    try {
        console.log(`Processing credits purchase for user ${uid}...`);

        // First, get current user profile
        const currentProfile = await getUserProfile(uid);

        if (!currentProfile) {
            throw new Error('User profile not found');
        }

        // Calculate new credits
        const newPaidCredits = currentProfile.credits.paid + creditsToPurchase;

        // Update user with new credits
        const updatedUser = await updateUser(uid, {
            credits: {
                free: currentProfile.credits.free,
                paid: newPaidCredits,
            },
        });

        console.log('Credits updated successfully:', {
            previousPaidCredits: currentProfile.credits.paid,
            newPaidCredits: updatedUser.credits.paid,
            creditsPurchased: creditsToPurchase,
        });

        return updatedUser;
    } catch (error: any) {
        console.log('Failed to update credits:', error.message);
        throw error;
    }
};

// ============================================
// EXAMPLE 5: Deduct Credits After AI Request
// ============================================

export const deductUserCredits = async (
    uid: string,
    creditsToDeduct: number = 1
) => {
    try {
        console.log(`Deducting ${creditsToDeduct} credits from user ${uid}...`);

        // Get current user profile
        const currentProfile = await getUserProfile(uid);

        if (!currentProfile) {
            throw new Error('User profile not found');
        }

        let newFreeCredits = currentProfile.credits.free;
        let newPaidCredits = currentProfile.credits.paid;

        // Deduct from free credits first
        if (newFreeCredits >= creditsToDeduct) {
            newFreeCredits -= creditsToDeduct;
        } else {
            // Not enough free credits, use paid credits
            const remainingToDeduct = creditsToDeduct - newFreeCredits;
            newFreeCredits = 0;

            if (newPaidCredits >= remainingToDeduct) {
                newPaidCredits -= remainingToDeduct;
            } else {
                throw new Error('Insufficient credits');
            }
        }

        // Update user with new credits
        const updatedUser = await updateUser(uid, {
            credits: {
                free: newFreeCredits,
                paid: newPaidCredits,
            },
        });

        console.log('Credits deducted successfully:', {
            previousFree: currentProfile.credits.free,
            previousPaid: currentProfile.credits.paid,
            newFree: updatedUser.credits.free,
            newPaid: updatedUser.credits.paid,
        });

        return updatedUser;
    } catch (error: any) {
        console.log('Failed to deduct credits:', error.message);
        throw error;
    }
};

// ============================================
// EXAMPLE 6: Check Proxy Health Before Critical Operations
// ============================================

export const performCriticalOperation = async (uid: string) => {
    try {
        // Always check health before critical operations
        console.log('Checking proxy service health...');
        const isHealthy = await checkProxyHealth();

        if (!isHealthy) {
            throw new Error('Proxy service is currently unavailable. Please try again later.');
        }

        console.log('Proxy service is healthy, proceeding...');

        // Perform your operation
        const profile = await getUserProfile(uid);

        // ... rest of your logic

        return profile;
    } catch (error: any) {
        console.log('Critical operation failed:', error.message);
        throw error;
    }
};

// ============================================
// EXAMPLE 7: React Component Usage
// ============================================

/*
import React, { useEffect, useState } from 'react';
import { View, Text, Button } from 'react-native';
import { getUserProfile } from '@/services/firebaseProxy.service';
import { useAuth } from '@/contexts/AuthContext'; // Your auth context

export const UserProfileScreen = () => {
  const { user } = useAuth(); // Get authenticated user
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadProfile();
  }, [user?.uid]);

  const loadProfile = async () => {
    if (!user?.uid) return;

    try {
      setLoading(true);
      setError(null);
      
      const userProfile = await getUserProfile(user.uid);
      setProfile(userProfile);
    } catch (err) {
      console.log('Failed to load profile:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Text>Loading profile...</Text>;
  }

  if (error) {
    return (
      <View>
        <Text>Error: {error}</Text>
        <Button title="Retry" onPress={loadProfile} />
      </View>
    );
  }

  if (!profile) {
    return <Text>No profile found</Text>;
  }

  return (
    <View>
      <Text>Email: {profile.email}</Text>
      <Text>Free Credits: {profile.credits.free}</Text>
      <Text>Paid Credits: {profile.credits.paid}</Text>
      <Button title="Refresh" onPress={loadProfile} />
    </View>
  );
};
*/

// ============================================
// DEBUGGING HELPERS
// ============================================

/**
 * Log current proxy configuration
 */
export const logProxyConfig = () => {
    console.log('=== FIREBASE PROXY CONFIGURATION ===');
    console.log('Base URL:', PROXY_CONFIG.BASE_URL);
    console.log('Endpoints:', PROXY_CONFIG.ENDPOINTS);
    console.log('===================================');
};

/**
 * Test all proxy endpoints
 */
export const testAllProxyEndpoints = async () => {
    console.log('Testing all proxy endpoints...');

    try {
        // 1. Health check
        console.log('\n1. Testing health endpoint...');
        const isHealthy = await checkProxyHealth();
        console.log('Health check:', isHealthy ? '✅ PASSED' : '❌ FAILED');

        // 2. Get all users
        console.log('\n2. Testing getUsers endpoint...');
        const users = await getUsers();
        console.log(`getUsers: ✅ PASSED (${users.length} users)`);

        // 3. Create test user
        console.log('\n3. Testing createUser endpoint...');
        const testUserId = `test_${Date.now()}`;
        try {
            const newUser = await createUser(testUserId, 'test@example.com');
            console.log('createUser: ✅ PASSED', newUser);
        } catch (error: any) {
            if (error.message.includes('already exists')) {
                console.log('createUser: ⚠️  User already exists (expected)');
            } else {
                throw error;
            }
        }

        // 4. Get user profile
        console.log('\n4. Testing getUserProfile endpoint...');
        const profile = await getUserProfile(testUserId);
        console.log('getUserProfile: ✅ PASSED', profile);

        // 5. Update user
        console.log('\n5. Testing updateUser endpoint...');
        const updatedUser = await updateUser(testUserId, {
            credits: { free: 20, paid: 5 },
        });
        console.log('updateUser: ✅ PASSED', updatedUser);

        console.log('\n✅ All proxy endpoint tests passed!');
    } catch (error: any) {
        console.log('\n❌ Proxy endpoint test failed:', error.message);
    }
};
