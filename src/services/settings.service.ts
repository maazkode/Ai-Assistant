import { databaseService } from './database.service';
import { handleError } from '../utils/errorHandler';

class SettingsService {
  /**
   * Get a setting value by key
   */
  async getSetting(key: string, defaultValue: string): Promise<string> {
    try {
      const db = await databaseService.getDatabase();
      return new Promise((resolve) => {
        db.transaction((tx: any) => {
          tx.executeSql(
            'SELECT value FROM settings WHERE key = ?',
            [key],
            (_: any, results: any) => {
              if (results.rows.length > 0) {
                resolve(results.rows.item(0).value);
              } else {
                resolve(defaultValue);
              }
            },
            (_: any, error: any) => {
              console.error(`[SettingsService] Error getting setting ${key}:`, error);
              resolve(defaultValue);
            }
          );
        });
      });
    } catch (error) {
      console.error(`[SettingsService] Exception getting setting ${key}:`, error);
      return defaultValue;
    }
  }

  /**
   * Save a setting value
   */
  async saveSetting(key: string, value: string): Promise<void> {
    try {
      const db = await databaseService.getDatabase();
      return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
          tx.executeSql(
            'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
            [key, value],
            () => resolve(),
            (_: any, error: any) => {
              handleError(error, { silent: true });
              reject(error);
            }
          );
        });
      });
    } catch (error) {
      handleError(error);
    }
  }

  /**
   * Get multiple settings at once
   */
  async getSettings(keys: { [key: string]: string }): Promise<{ [key: string]: string }> {
    const results: { [key: string]: string } = {};
    const promises = Object.keys(keys).map(async (key) => {
      results[key] = await this.getSetting(key, keys[key]);
    });
    await Promise.all(promises);
    return results;
  }
}

export const settingsService = new SettingsService();
export default settingsService;
