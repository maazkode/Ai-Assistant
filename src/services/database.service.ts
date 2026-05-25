import SQLite from 'react-native-sqlite-2';
import { handleError } from '../utils/errorHandler';

const DATABASE_NAME = 'AIAssistant.db';

class DatabaseService {
  private db: any = null;
  private initPromise: Promise<void> | null = null;
  private isInitialized = false;

  // ─────────────────────────────────────────────
  // Init
  // ─────────────────────────────────────────────

  /**
   * Initialize the database and create tables.
   * Safe to call multiple times — subsequent calls wait for the first.
   */
  async init(): Promise<void> {
    if (this.isInitialized) return;

    // ✅ Fix 1: keep initPromise alive for the full duration so concurrent
    // callers await the same promise instead of racing to re-initialize.
    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = (async () => {
      try {
        this.db = SQLite.openDatabase(
          DATABASE_NAME,
          '1.0',
          'AI Assistant Database',
          1
        );
        console.log('[DB] Database opened successfully');
        await this.createTables();
        this.isInitialized = true;
        console.log('[DB] Initialization complete');
      } catch (error) {
        // ✅ Fix 2: reset db so the next call can retry cleanly
        this.db = null;
        this.isInitialized = false;
        handleError(error, { silent: true });
        throw error;
      } finally {
        // ✅ Fix 1: only clear the promise AFTER state is fully settled
        this.initPromise = null;
      }
    })();

    return this.initPromise;
  }

  // ─────────────────────────────────────────────
  // Table creation
  // ─────────────────────────────────────────────

  private async createTables(): Promise<void> {
    if (!this.db) throw new Error('[DB] Database not initialized');

    return new Promise((resolve, reject) => {
      this.db.transaction(
        (tx: any) => {
          // Conversations table
          tx.executeSql(
            `CREATE TABLE IF NOT EXISTS conversations (
                            id           TEXT    PRIMARY KEY,
                            type         TEXT    NOT NULL,
                            title        TEXT    NOT NULL,
                            preview      TEXT,
                            createdAt    INTEGER NOT NULL,
                            updatedAt    INTEGER NOT NULL,
                            messageCount INTEGER DEFAULT 0
                        );`,
            [],
            () => console.log('[DB] conversations table ready'),
            // ✅ Fix 3: propagate critical table errors so transaction rolls back
            (_: any, error: any) => {
              console.error('[DB] Failed to create conversations table:', error);
              return true; // returning true tells SQLite to roll back
            }
          );

          // Messages table
          tx.executeSql(
            `CREATE TABLE IF NOT EXISTS messages (
                            id             TEXT    PRIMARY KEY,
                            conversationId TEXT    NOT NULL,
                            text           TEXT    NOT NULL,
                            isUser         INTEGER NOT NULL,
                            timestamp      INTEGER NOT NULL,
                            videos         TEXT,
                            metadata       TEXT,
                            FOREIGN KEY (conversationId) REFERENCES conversations(id) ON DELETE CASCADE
                        );`,
            [],
            () => console.log('[DB] messages table ready'),
            (_: any, error: any) => {
              console.error('[DB] Failed to create messages table:', error);
              return true;
            }
          );

          // Migration: add metadata column if missing (safe to fail silently)
          tx.executeSql(
            `ALTER TABLE messages ADD COLUMN metadata TEXT;`,
            [],
            () => console.log('[DB] metadata column migration applied'),
            () => false // column already exists — not an error, don't roll back
          );

          // Settings table
          tx.executeSql(
            `CREATE TABLE IF NOT EXISTS settings (
                            key   TEXT PRIMARY KEY,
                            value TEXT NOT NULL
                        );`,
            [],
            () => console.log('[DB] settings table ready'),
            (_: any, error: any) => {
              console.error('[DB] Failed to create settings table:', error);
              return true;
            }
          );

          // Index: messages by conversationId
          tx.executeSql(
            `CREATE INDEX IF NOT EXISTS idx_messages_conversationId
                         ON messages(conversationId);`,
            [],
            () => console.log('[DB] messages index ready'),
            (_: any, error: any) => {
              console.error('[DB] Failed to create messages index:', error);
              return true;
            }
          );

          // Index: conversations by updatedAt
          tx.executeSql(
            `CREATE INDEX IF NOT EXISTS idx_conversations_updatedAt
                         ON conversations(updatedAt DESC);`,
            [],
            () => console.log('[DB] conversations index ready'),
            (_: any, error: any) => {
              console.error('[DB] Failed to create conversations index:', error);
              return true;
            }
          );
        },
        (error: any) => {
          console.error('[DB] Transaction failed:', error);
          reject(error);
        },
        () => {
          console.log('[DB] All tables and indexes created successfully');
          resolve();
        }
      );
    });
  }

  // ─────────────────────────────────────────────
  // Core access
  // ─────────────────────────────────────────────

  /**
   * Returns the database instance, auto-initializing if needed.
   */
  async getDatabase(): Promise<any> {
    if (!this.isInitialized) {
      console.log('[DB] Auto-initializing...');
      await this.init();
    }
    return this.db;
  }

  /**
   * Close the database connection.
   */
  async close(): Promise<void> {
    if (this.db) {
      this.db.close();
      this.db = null;
      // ✅ Fix 5: reset flag so getDatabase() can re-init after close
      this.isInitialized = false;
      console.log('[DB] Database closed');
    }
  }

  // ─────────────────────────────────────────────
  // Settings key-value store
  // ─────────────────────────────────────────────

  /**
   * Persist a key-value setting.
   */
  async setSetting(key: string, value: string): Promise<void> {
    const db = await this.getDatabase();
    return new Promise((resolve, reject) => {
      db.transaction((tx: any) => {
        tx.executeSql(
          `INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)`,
          [key, value],
          () => resolve(),
          (_: any, error: any) => {
            handleError(error, { silent: true });
            reject(error);
            return true;
          }
        );
      });
    });
  }

  /**
   * Retrieve a setting by key. Returns null if not found.
   */
  async getSetting(key: string): Promise<string | null> {
    const db = await this.getDatabase();
    return new Promise((resolve, reject) => {
      db.transaction((tx: any) => {
        tx.executeSql(
          `SELECT value FROM settings WHERE key = ?`,
          [key],
          (_: any, results: any) => {
            resolve(results.rows.length > 0 ? results.rows.item(0).value : null);
          },
          (_: any, error: any) => {
            handleError(error, { silent: true });
            reject(error);
            return true;
          }
        );
      });
    });
  }

  // ─────────────────────────────────────────────
  // Reset
  // ─────────────────────────────────────────────

  /**
   * ✅ Fix 4: Renamed from deleteDatabase — this only closes the connection.
   * To fully delete the SQLite file, use react-native-fs to remove the file
   * from the app's Documents directory after calling this method.
   */
  async resetConnection(): Promise<void> {
    try {
      await this.close();
      console.log('[DB] Connection reset. To fully delete data, remove the .db file via react-native-fs.');
    } catch (error) {
      handleError(error, { silent: true });
      throw error;
    }
  }
}

// Singleton
export const databaseService = new DatabaseService();
export default databaseService;