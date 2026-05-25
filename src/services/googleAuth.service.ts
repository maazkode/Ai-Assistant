/**
 * authService.ts
 *
 * Handles Google Sign-In, Firebase Auth, and account deletion.
 *
 * Depends on firestoreUserService for all Firestore operations.
 */

import {
    GoogleSignin,
    statusCodes,
} from '@react-native-google-signin/google-signin';
import {
    FirebaseAuthTypes,
    GoogleAuthProvider,
    getAuth,
    signInWithCredential,
    signOut as firebaseSignOut,
} from '@react-native-firebase/auth';

import {
    archiveAndDeleteUser,
    handleUserSignIn,
    SignInResult,
} from './firebaseUserHandler';
import { handleError } from '../utils/errorHandler';

// ─────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────

const WEB_CLIENT_ID =
    '566557198062-2bfvj2cm60opu0klpt01qdptr1s3nm7i.apps.googleusercontent.com';

// ─────────────────────────────────────────────
// Internal helpers
// ─────────────────────────────────────────────

/**
 * Centralised cancel detection — keeps the call-sites clean.
 * Handles all known shapes Google Sign-In throws for cancellation.
 */
function isCancelledError(error: any): boolean {
    const code = error?.code ?? error?.nativeErrorCode ?? error?.status;
    const message = String(error?.message ?? '').toLowerCase();
    return (
        code === statusCodes.SIGN_IN_CANCELLED ||
        code === 'SIGN_IN_CANCELLED' ||
        code === 'ERR_CANCELED' ||
        code === 12501 ||
        message.includes('cancel')
    );
}

// ─────────────────────────────────────────────
// Public API
// ─────────────────────────────────────────────

/**
 * initializeGoogleSignIn
 * Call once at app startup (e.g. in App.tsx useEffect).
 */
export const initializeGoogleSignIn = (): void => {
    GoogleSignin.configure({
        webClientId: WEB_CLIENT_ID,
        offlineAccess: true,
    });
};

/**
 * signInWithGoogle
 *
 * Returns a result object so callers can branch their UX:
 *   - 'created'  → new user, show onboarding
 *   - 'restored' → returning deleted user, show welcome-back
 *   - 'updated'  → regular sign-in, proceed normally
 *
 * Returns null if the user cancelled.
 */
export const signInWithGoogle = async (): Promise<
    (FirebaseAuthTypes.UserCredential & { firestoreResult: SignInResult }) | null
> => {
    try {
        await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

        const response = await GoogleSignin.signIn();

        if (response.type === 'cancelled') {
            return null;
        }

        const idToken = response.data?.idToken;
        if (!idToken) return null;

        const credential = GoogleAuthProvider.credential(idToken);
        const auth = getAuth();
        const userCredential = await signInWithCredential(auth, credential);

        // ── Firestore: create / restore / update ──────────────────────────
        // handleUserSignIn() is atomic and returns what happened.
        // This replaces the old ensureUserInFirestore().
        let firestoreResult: SignInResult = { status: 'updated' };
        try {
            firestoreResult = await handleUserSignIn();
        } catch (profileError) {
            // Non-fatal: user is authenticated. Firestore sync can retry.
            handleError(profileError, {
                title: 'Profile Sync Warning',
                message: 'Signed in, but profile sync is delayed.',
                silent: true,
            });
        }

        return { ...userCredential, firestoreResult };

    } catch (error: any) {
        if (isCancelledError(error)) return null;

        handleError(error, {
            title: 'Sign-In Error',
            message: 'Something went wrong during Google Sign-In.',
            silent: true,
        });
        throw error;
    }
};

/**
 * signOut
 * Signs out from both Google and Firebase Auth.
 */
export const signOut = async (): Promise<void> => {
    try {
        await GoogleSignin.signOut();
        await firebaseSignOut(getAuth());
    } catch (error) {
        handleError(error, {
            title: 'Sign-Out Error',
            message: 'Failed to sign out completely.',
            silent: true,
        });
        throw error;
    }
};

/**
 * deleteAccount
 *
 * Full deletion flow:
 *   1. Archive + delete Firestore data AND Auth account (via Backend).
 *   2. Sign out from Google to clear session.
 */
export const deleteAccount = async (): Promise<void> => {
    const user = getAuth().currentUser;

    if (!user) {
        throw new Error('No authenticated user to delete.');
    }

    try {
        console.log("📞 CALLING CLOUD FUNCTION DELETE");
        // Step 1 — Backend handles Firestore archival AND Auth deletion.
        // This is safer as it bypasses "requires-recent-login" restrictions.
        await archiveAndDeleteUser();

        // Step 2 — Clear Google session.
        await GoogleSignin.signOut();

    } catch (error: any) {
        handleError(error, {
            title: 'Delete Account Error',
            message: 'Failed to delete your account. Please try again.',
            silent: true,
        });
        throw error;
    }
};

/**
 * getCurrentUser
 */
export const getCurrentUser = (): FirebaseAuthTypes.User | null =>
    getAuth().currentUser;

/**
 * isSignedIn
 */
export const isSignedIn = (): boolean => getAuth().currentUser !== null;