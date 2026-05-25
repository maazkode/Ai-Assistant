/**
 * Firebase Proxy Service
 * Accesses Auth and Firestore through the Functions proxy
 * External devices only need one ngrok URL
 */

import { API_MODE, PROJECT_ID } from '../config/api.config';
import { handleError } from '../utils/errorHandler';
import { Platform } from 'react-native';

// ============================================
// BASE URL HELPER
// ============================================

const getProxyBaseURL = (): string => {
    if (API_MODE === 'emulator') {
        const host = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
        return `http://${host}:5001/${PROJECT_ID}/us-central1/proxy`;
    }

    // Production mode would use production Cloud Functions URL
    return `https://us-central1-${PROJECT_ID}.cloudfunctions.net/proxy`;
};


const PROXY_BASE_URL = getProxyBaseURL();

// ============================================
// INTERFACES
// ============================================

interface UserProfile {
    uid: string;
    email: string | null;
    credits: {
        free: number;
        paid: number;
    };
    createdAt: any;
    updatedAt: any;
}

interface ProxyResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
    details?: string;
}

// ============================================
// PROXY SERVICE METHODS
// ============================================

/**
 * Get user profile by UID
 * @param uid - User ID
 * @returns User profile data
 */
export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
    if (!uid) {
        console.log('[PROXY SERVICE] getUserProfile: uid is required');
        throw new Error('uid is required');
    }

    const url = `${PROXY_BASE_URL}/getUserProfile?uid=${uid}`;
    console.log(`[PROXY SERVICE] Fetching user profile: ${url}`);

    try {
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        const result: ProxyResponse<UserProfile> = await response.json();

        if (!response.ok) {
            console.log('[PROXY SERVICE] getUserProfile failed:', result.message);
            throw new Error(result.message || 'Failed to fetch user profile');
        }

        console.log('[PROXY SERVICE] User profile fetched successfully');
        return result.data || null;
    } catch (error: any) {
        handleError(error, { silent: true });
        throw error;
    }
};

/**
 * Get all users from Firestore
 * @returns Array of user profiles
 */
export const getUsers = async (): Promise<UserProfile[]> => {
    const url = `${PROXY_BASE_URL}/getUsers`;
    console.log(`[PROXY SERVICE] Fetching all users: ${url}`);

    try {
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        const result: ProxyResponse<UserProfile[]> & { count?: number } = await response.json();

        if (!response.ok) {
            console.log('[PROXY SERVICE] getUsers failed:', result.message);
            throw new Error(result.message || 'Failed to fetch users');
        }

        console.log(`[PROXY SERVICE] Users fetched successfully: ${result.count || 0} users`);
        return result.data || [];
    } catch (error: any) {
        handleError(error, { silent: true });
        throw error;
    }
};

/**
 * Create a new user document in Firestore
 * @param uid - User ID
 * @param email - User email (optional)
 * @param credits - Initial credits (optional)
 * @returns Created user data
 */
export const createUser = async (
    uid: string,
    email?: string,
    credits?: { free: number; paid: number }
): Promise<UserProfile> => {
    if (!uid) {
        console.log('[PROXY SERVICE] createUser: uid is required');
        throw new Error('uid is required');
    }

    const url = `${PROXY_BASE_URL}/createUser`;
    console.log(`[PROXY SERVICE] Creating user: ${url}`);

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                uid,
                email: email || null,
                credits: credits || { free: 2, paid: 0 },
            }),
        });

        const result: ProxyResponse<UserProfile> = await response.json();

        if (!response.ok) {
            console.log('[PROXY SERVICE] createUser failed:', result.message);
            throw new Error(result.message || 'Failed to create user');
        }

        console.log('[PROXY SERVICE] User created successfully');
        return result.data!;
    } catch (error: any) {
        handleError(error, { silent: true });
        throw error;
    }
};

/**
 * Update an existing user document in Firestore
 * @param uid - User ID
 * @param updateFields - Fields to update
 * @returns Updated user data
 */
export const updateUser = async (
    uid: string,
    updateFields: Partial<Omit<UserProfile, 'uid' | 'createdAt' | 'updatedAt'>>
): Promise<UserProfile> => {
    if (!uid) {
        console.log('[PROXY SERVICE] updateUser: uid is required');
        throw new Error('uid is required');
    }

    const url = `${PROXY_BASE_URL}/updateUser`;
    console.log(`[PROXY SERVICE] Updating user: ${url}`);

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                uid,
                ...updateFields,
            }),
        });

        const result: ProxyResponse<UserProfile> = await response.json();

        if (!response.ok) {
            console.log('[PROXY SERVICE] updateUser failed:', result.message);
            throw new Error(result.message || 'Failed to update user');
        }

        console.log('[PROXY SERVICE] User updated successfully');
        return result.data!;
    } catch (error: any) {
        handleError(error, { silent: true });
        throw error;
    }
};

/**
 * Health check for proxy endpoints
 * @returns Health status
 */
export const checkProxyHealth = async (): Promise<boolean> => {
    const url = `${PROXY_BASE_URL}/health-proxy`;
    console.log(`[PROXY SERVICE] Checking proxy health: ${url}`);

    try {
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        const result = await response.json();

        if (response.ok && result.status === 'ok') {
            console.log('[PROXY SERVICE] Proxy health check passed');
            return true;
        }

        console.log('[PROXY SERVICE] Proxy health check failed');
        return false;
    } catch (error: any) {
        console.log('[PROXY SERVICE] Proxy health check error:', error.message);
        return false;
    }
};

// ============================================
// EXPORT PROXY CONFIG
// ============================================

export const PROXY_CONFIG = {
    BASE_URL: PROXY_BASE_URL,
    ENDPOINTS: {
        GET_USER_PROFILE: `${PROXY_BASE_URL}/getUserProfile`,
        GET_USERS: `${PROXY_BASE_URL}/getUsers`,
        CREATE_USER: `${PROXY_BASE_URL}/createUser`,
        UPDATE_USER: `${PROXY_BASE_URL}/updateUser`,
        HEALTH: `${PROXY_BASE_URL}/health-proxy`,
    },
};

console.log('🔧 PROXY SERVICE CONFIG');
console.log('📍 Base URL:', PROXY_BASE_URL);
console.log('🔗 Mode:', API_MODE);
