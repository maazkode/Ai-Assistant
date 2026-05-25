/**
 * Firestore User Handler - Code Examples
 * 
 * This file shows practical examples of how to use the Firestore user management system.
 */

import { ensureUserInFirestore, getUserDocument, UserDocument } from './src/services/firebaseUserHandler';
import { getAuth, onAuthStateChanged } from '@react-native-firebase/auth';
import { getFirestore, doc, updateDoc } from '@react-native-firebase/firestore';
import { useEffect, useState } from 'react';
import { Text, View, Button, Image, ActivityIndicator, Alert, StyleSheet } from 'react-native';


// ============================================
// EXAMPLE 1: Already Integrated - Google Sign-In
// ============================================

/**
 * This is ALREADY implemented in src/services/googleAuth.service.ts
 * No additional action needed!
 */
export const exampleGoogleSignIn = async () => {
    // ... Google sign-in logic ...

    // After successful authentication
    await ensureUserInFirestore(); // ✅ Already called on line 50

    // User document is now created or updated!
};

// ============================================
// EXAMPLE 2: Already Integrated - Auth State Listener
// ============================================

/**
 * This is ALREADY implemented in src/screens/HomeScreen.tsx
 * No additional action needed!
 */
export const ExampleAuthListener = () => {
    useEffect(() => {
        const authInstance = getAuth();
        const subscriber = onAuthStateChanged(authInstance, (user) => {
            if (user) {
                // ✅ Already called on lines 46-54 in HomeScreen.tsx
                ensureUserInFirestore().catch(err =>
                    console.log('Error ensuring user profile:', err)
                );
            }
        });
        return subscriber;
    }, []);
};

// ============================================
// EXAMPLE 3: Display User Profile
// ============================================

/**
 * NEW - Use this to fetch and display user data
 */
export const UserProfileExample = () => {
    const [profile, setProfile] = useState<UserDocument | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadUserProfile();
    }, []);

    const loadUserProfile = async () => {
        try {
            const authInstance = getAuth();
            const currentUser = authInstance.currentUser;

            if (!currentUser) {
                console.log('No user signed in');
                setLoading(false);
                return;
            }

            // Fetch user document from Firestore
            const userDoc = await getUserDocument(currentUser.uid);

            if (userDoc) {
                setProfile(userDoc);
                console.log('User profile loaded:', {
                    email: userDoc.email,
                    role: userDoc.role,
                    isActive: userDoc.isActive,
                });
            } else {
                console.log('User document not found');
            }
        } catch (error) {
            console.error('Failed to load user profile:', error);
        } finally {
            setLoading(false);
        }
    };

    // Use profile data in your UI
    if (loading) {
        return <Text>Loading profile...</Text>;
    }

    if (!profile) {
        return <Text>No profile found</Text>;
    }

    return (
        <View>
            <Text>Email: {profile.email}</Text>
            <Text>Display Name: {profile.displayName}</Text>
            <Text>Role: {profile.role}</Text>
            <Text>Account Active: {profile.isActive ? 'Yes' : 'No'}</Text>
            <Text>Provider: {profile.provider}</Text>
        </View>
    );
};

// ============================================
// EXAMPLE 4: Check User Role/Permissions
// ============================================

/**
 * NEW - Use this to implement role-based access control
 */
export const checkUserPermissions = async (): Promise<boolean> => {
    try {
        const authInstance = getAuth();
        const currentUser = authInstance.currentUser;

        if (!currentUser) {
            return false;
        }

        const userDoc = await getUserDocument(currentUser.uid);

        if (!userDoc) {
            console.log('User document not found');
            return false;
        }

        // Check if user is admin
        if (userDoc.role === 'admin') {
            console.log('✅ User is an admin');
            return true;
        }

        // Check if account is active
        if (!userDoc.isActive) {
            console.log('❌ Account is inactive');
            return false;
        }

        console.log('✅ User permissions verified');
        return true;

    } catch (error) {
        console.error('Error checking permissions:', error);
        return false;
    }
};

// ============================================
// EXAMPLE 5: Update User Data (Future)
// ============================================

/**
 * NEW - Template for updating user data
 * Note: You'll need to implement this if you need to update user fields
 */
export const updateUserProfile = async (displayName: string) => {
    try {
        const authInstance = getAuth();
        const currentUser = authInstance.currentUser;

        if (!currentUser) {
            throw new Error('No user signed in');
        }

        const db = getFirestore();
        const userRef = doc(db, 'users', currentUser.uid);

        // Update only specific fields
        await updateDoc(userRef, {
            displayName: displayName,
            // lastLogin is automatically updated by ensureUserInFirestore()
        });

        console.log('✅ User profile updated');

    } catch (error) {
        console.error('Error updating profile:', error);
        throw error;
    }
};

// ============================================
// EXAMPLE 6: React Hook - useUserProfile
// ============================================

/**
 * NEW - Custom hook for easy user profile access
 */
export const useUserProfile = () => {
    const [profile, setProfile] = useState<UserDocument | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const authInstance = getAuth();
        const subscriber = onAuthStateChanged(authInstance, async (user) => {
            if (!user) {
                setProfile(null);
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError(null);

                // Ensure user document exists/updated
                await ensureUserInFirestore();

                // Fetch user document
                const userDoc = await getUserDocument(user.uid);
                setProfile(userDoc);

            } catch (err: any) {
                console.error('Error loading user profile:', err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        });

        return subscriber;
    }, []);

    return { profile, loading, error };
};

// Usage in a component:
export const ProfileScreenExample = () => {
    const { profile, loading, error } = useUserProfile();

    if (loading) return <Text>Loading...</Text>;
    if (error) return <Text>Error: {error}</Text>;
    if (!profile) return <Text>No profile found</Text>;

    return (
        <View>
            <Text>Welcome, {profile.displayName}!</Text>
            <Text>Email: {profile.email}</Text>
            <Text>Role: {profile.role}</Text>
        </View>
    );
};

// ============================================
// EXAMPLE 7: Admin Check Middleware
// ============================================

/**
 * NEW - Protect admin-only screens
 */
export const requireAdmin = async (): Promise<boolean> => {
    try {
        const authInstance = getAuth();
        const currentUser = authInstance.currentUser;

        if (!currentUser) {
            console.log('❌ No user signed in');
            return false;
        }

        const userDoc = await getUserDocument(currentUser.uid);

        if (!userDoc) {
            console.log('❌ User document not found');
            return false;
        }

        if (userDoc.role !== 'admin') {
            console.log('❌ User is not an admin');
            return false;
        }

        console.log('✅ Admin access granted');
        return true;

    } catch (error) {
        console.error('Error checking admin status:', error);
        return false;
    }
};

// Usage in navigation:
export const AdminOnlyScreen = ({ navigation }: any) => {
    const [hasAccess, setHasAccess] = useState(false);

    useEffect(() => {
        const checkAccess = async () => {
            const isAdmin = await requireAdmin();

            if (!isAdmin) {
                // Redirect to home if not admin
                navigation.navigate('Home');
                return;
            }

            setHasAccess(true);
        };

        checkAccess();
    }, []);

    if (!hasAccess) {
        return <Text>Checking permissions...</Text>;
    }

    return (
        <View>
            <Text>Admin Panel</Text>
            {/* Admin-only content */}
        </View>
    );
};

// ============================================
// EXAMPLE 8: Sync User Data Manually
// ============================================

/**
 * NEW - Force refresh user data (rarely needed)
 */
export const refreshUserData = async () => {
    try {
        console.log('🔄 Refreshing user data...');

        // Force sync with Firestore
        await ensureUserInFirestore();

        // Fetch latest data
        const authInstance = getAuth();
        const currentUser = authInstance.currentUser;
        if (currentUser) {
            const userDoc = await getUserDocument(currentUser.uid);
            console.log('✅ User data refreshed:', userDoc);
            return userDoc;
        }

        return null;

    } catch (error) {
        console.error('❌ Error refreshing user data:', error);
        throw error;
    }
};

// ============================================
// EXAMPLE 9: Check Account Status
// ============================================

/**
 * NEW - Verify account is active before allowing actions
 */
export const verifyAccountActive = async (): Promise<boolean> => {
    try {
        const authInstance = getAuth();
        const currentUser = authInstance.currentUser;

        if (!currentUser) {
            return false;
        }

        const userDoc = await getUserDocument(currentUser.uid);

        if (!userDoc) {
            console.log('User document not found');
            return false;
        }

        if (!userDoc.isActive) {
            console.log('⚠️ Account is inactive');
            // You can show a modal or navigate to reactivation screen
            return false;
        }

        return true;

    } catch (error) {
        console.error('Error checking account status:', error);
        return false;
    }
};

// ============================================
// EXAMPLE 10: Get User Creation Date
// ============================================

/**
 * NEW - Display how long user has been a member
 */
export const getMembershipDuration = async (): Promise<string> => {
    try {
        const authInstance = getAuth();
        const currentUser = authInstance.currentUser;

        if (!currentUser) {
            return 'Not signed in';
        }

        const userDoc = await getUserDocument(currentUser.uid);

        if (!userDoc || !userDoc.createdAt) {
            return 'Unknown';
        }

        // Convert Firestore timestamp to Date
        const createdAt = userDoc.createdAt && typeof (userDoc.createdAt as any).toDate === 'function'
            ? (userDoc.createdAt as any).toDate()
            : new Date((userDoc.createdAt as any)?.seconds * 1000 || Date.now());
        const now = new Date();
        const diffMs = now.getTime() - createdAt.getTime();
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
            return 'Joined today';
        } else if (diffDays === 1) {
            return 'Joined yesterday';
        } else if (diffDays < 30) {
            return `Member for ${diffDays} days`;
        } else if (diffDays < 365) {
            const months = Math.floor(diffDays / 30);
            return `Member for ${months} month${months > 1 ? 's' : ''}`;
        } else {
            const years = Math.floor(diffDays / 365);
            return `Member for ${years} year${years > 1 ? 's' : ''}`;
        }

    } catch (error) {
        console.error('Error getting membership duration:', error);
        return 'Unknown';
    }
};

// ============================================
// SUMMARY
// ============================================

/**
 * KEY POINTS:
 * 
 * 1. ensureUserInFirestore() is ALREADY CALLED automatically:
 *    ✅ After Google Sign-In (googleAuth.service.ts)
 *    ✅ On Auth State Change (HomeScreen.tsx)
 * 
 * 2. You DO NOT need to call ensureUserInFirestore() manually
 *    unless you have a specific reason to force sync
 * 
 * 3. Use getUserDocument(uid) to fetch user profile data
 *    for display or permission checks
 * 
 * 4. The UserDocument interface gives you type safety:
 *    - uid
 *    - email
 *    - displayName
 *    - photoURL
 *    - provider
 *    - role ('user' | 'admin' | 'premium')
 *    - isActive (boolean)
 *    - credits (nested object: {free, paid, total})
 *    - isPaidUser (boolean) [DEPRECATED: Use credits.paid > 0]
 *    - hasUsedAdReward (boolean)
 *    - createdAt (Timestamp)
 *    - lastLogin (Timestamp)
 * 
 * 5. All timestamps are server-generated for accuracy
 * 
 * 6. The system is idempotent - safe to call multiple times
 * 
 * 7. Security rules ensure users can only access their own data
 */

export default {
    // Main functions (already integrated)
    ensureUserInFirestore,
    getUserDocument,

    // New helper functions (use as needed)
    checkUserPermissions,
    requireAdmin,
    verifyAccountActive,
    getMembershipDuration,
    refreshUserData,

    // React hooks
    useUserProfile,
};
