import axios from 'axios';

/**
 * Utility to check if the device has an active internet connection.
 * We use a lightweight HEAD request to a reliable server (Google) to verify connectivity.
 * 
 * @returns Promise<boolean> - true if online, false if offline
 */
export async function checkInternetConnection(): Promise<boolean> {
    try {
        // Use a timeout to avoid hanging indefinitely
        // Use a HEAD request to minimize data usage
        await axios.head('https://www.google.com', {
            timeout: 5000,
        });
        return true;
    } catch (error: any) {
        console.log('[networkUtils] Connection check failed:', error.message);
        // If it's a timeout or network error, we're likely offline
        return false;
    }
}
