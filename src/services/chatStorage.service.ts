import { databaseService } from './database.service';
import type { Message, YouTubeVideo } from '../types/chat';
import { handleError } from '../utils/errorHandler';

export type ConversationType = 'simple' | 'cooking' | 'rewrite' | 'explain' | 'brainstorm' | 'grammar' | 'lifeAdvice' | 'quickAnswer' | 'summarize' | 'planner' | 'code' | 'translate' | 'recommendations';

export interface Conversation {
  id: string;
  type: ConversationType;
  title: string;
  preview?: string;
  createdAt: number;
  updatedAt: number;
  messageCount: number;
}

export interface StoredMessage {
  id: string;
  conversationId: string;
  text: string;
  isUser: boolean;
  timestamp: number;
  videos?: YouTubeVideo[];
}

class ChatStorageService {
  /**
   * Initialize the storage service
   */
  async init(): Promise<void> {
    await databaseService.init();
  }

  /**
   * Create a new conversation
   */
  async createConversation(
    type: ConversationType,
    title: string,
    preview?: string
  ): Promise<string> {
    const db = await databaseService.getDatabase();
    const conversationId = `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const timestamp = Date.now();

    return new Promise((resolve, reject) => {
      db.transaction((tx: any) => {
        tx.executeSql(
          `INSERT INTO conversations (id, type, title, preview, createdAt, updatedAt, messageCount)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [conversationId, type, title, preview || null, timestamp, timestamp, 0],
          () => {
            console.log('Conversation created locally:', conversationId);
          },
          (_: any, error: any) => {
            handleError(error, { silent: true });
          }
        );
      },
        (error: any) => reject(error),
        () => resolve(conversationId));
    });
  }

  /**
   * Save a message to a conversation
   */
  async saveMessage(
    conversationId: string,
    text: string,
    isUser: boolean,
    videos?: YouTubeVideo[],
    metadata?: any
  ): Promise<string> {
    const db = await databaseService.getDatabase();
    const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const timestamp = Date.now();
    const videosJson = videos ? JSON.stringify(videos) : null;
    const metadataJson = metadata ? JSON.stringify(metadata) : null;

    return new Promise((resolve, reject) => {
      db.transaction((tx: any) => {
        // Insert the message
        tx.executeSql(
          `INSERT INTO messages (id, conversationId, text, isUser, timestamp, videos, metadata)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [messageId, conversationId, text, isUser ? 1 : 0, timestamp, videosJson, metadataJson],
          () => {
            // Update conversation's updatedAt, messageCount, and preview
            const preview = text.substring(0, 100);
            tx.executeSql(
              `UPDATE conversations 
               SET updatedAt = ?,
                   messageCount = messageCount + 1,
                   preview = ?
               WHERE id = ?`,
              [timestamp, preview, conversationId],
              () => {
                console.log('Message saved locally:', messageId);
              },
              (_: any, error: any) => handleError(error, { silent: true })
            );
          },
          (_: any, error: any) => {
            handleError(error, { silent: true });
          }
        );
      },
        (error: any) => reject(error),
        () => resolve(messageId));
    });
  }

  /**
   * Get all messages for a conversation
   */
  async getMessages(conversationId: string): Promise<Message[]> {
    const db = await databaseService.getDatabase();

    return new Promise((resolve, reject) => {
      db.transaction((tx: any) => {
        tx.executeSql(
          `SELECT * FROM messages 
           WHERE conversationId = ? 
           ORDER BY timestamp ASC`,
          [conversationId],
          (_: any, results: any) => {
            const messages: Message[] = [];
            for (let i = 0; i < results.rows.length; i++) {
              const row = results.rows.item(i);
                messages.push({
                id: row.id,
                text: row.text,
                isUser: row.isUser === 1,
                timestamp: row.timestamp,
                videos: row.videos ? JSON.parse(row.videos) : undefined,
                ...(row.metadata ? JSON.parse(row.metadata) : {}),
              });
            }
            resolve(messages);
          },
          (_: any, error: any) => {
            handleError(error, { silent: true });
            reject(error);
          }
        );
      });
    });
  }

  /**
   * Get a single conversation by ID
   */
  async getConversation(conversationId: string): Promise<Conversation | null> {
    const db = await databaseService.getDatabase();

    return new Promise((resolve, reject) => {
      db.transaction((tx: any) => {
        tx.executeSql(
          `SELECT * FROM conversations WHERE id = ?`,
          [conversationId],
          (_: any, results: any) => {
            if (results.rows.length === 0) {
              resolve(null);
              return;
            }

            const row = results.rows.item(0);
            resolve({
              id: row.id,
              type: row.type,
              title: row.title,
              preview: row.preview,
              createdAt: row.createdAt,
              updatedAt: row.updatedAt,
              messageCount: row.messageCount,
            });
          },
          (_: any, error: any) => {
            handleError(error, { silent: true });
            reject(error);
          }
        );
      });
    });
  }

  /**
   * Get all conversations, optionally filtered by type
   */
  async getAllConversations(type?: ConversationType): Promise<Conversation[]> {
    const db = await databaseService.getDatabase();

    return new Promise((resolve, reject) => {
      const query = type
        ? `SELECT * FROM conversations WHERE type = ? ORDER BY updatedAt DESC`
        : `SELECT * FROM conversations ORDER BY updatedAt DESC`;

      const params = type ? [type] : [];

      db.transaction((tx: any) => {
        tx.executeSql(
          query,
          params,
          (_: any, results: any) => {
            const conversations: Conversation[] = [];
            for (let i = 0; i < results.rows.length; i++) {
              const row = results.rows.item(i);
              conversations.push({
                id: row.id,
                type: row.type,
                title: row.title,
                preview: row.preview,
                createdAt: row.createdAt,
                updatedAt: row.updatedAt,
                messageCount: row.messageCount,
              });
            }
            resolve(conversations);
          },
          (_: any, error: any) => {
            handleError(error, { silent: true });
            reject(error);
          }
        );
      });
    });
  }

  /**
   * Update conversation title
   */
  async updateConversationTitle(conversationId: string, title: string): Promise<void> {
    const db = await databaseService.getDatabase();

    return new Promise((resolve, reject) => {
      const timestamp = Date.now();
      db.transaction((tx: any) => {
        tx.executeSql(
          `UPDATE conversations SET title = ?, updatedAt = ? WHERE id = ?`,
          [title, timestamp, conversationId],
          () => {
            resolve();
          },
          (_: any, error: any) => {
            handleError(error, { silent: true });
            reject(error);
          }
        );
      });
    });
  }

  /**
   * Delete a conversation and all its messages
   */
  async deleteConversation(conversationId: string): Promise<void> {
    const db = await databaseService.getDatabase();

    return new Promise((resolve, reject) => {
      db.transaction((tx: any) => {
        // Delete messages first
        tx.executeSql(
          `DELETE FROM messages WHERE conversationId = ?`,
          [conversationId],
          () => {
            // Delete conversation
            tx.executeSql(
              `DELETE FROM conversations WHERE id = ?`,
              [conversationId],
              () => {
                console.log('Conversation deleted locally:', conversationId);
              },
              (_: any, error: any) => handleError(error, { silent: true })
            );
          },
          (_: any, error: any) => handleError(error, { silent: true })
        );
      },
        (error: any) => reject(error),
        () => resolve());
    });
  }

  /**
   * Delete all conversations and messages (for testing or reset)
   */
  async clearAllData(): Promise<void> {
    const db = await databaseService.getDatabase();

    return new Promise((resolve, reject) => {
      db.transaction((tx: any) => {
        tx.executeSql(
          `DELETE FROM messages`,
          [],
          () => {
            tx.executeSql(
              `DELETE FROM conversations`,
              [],
              () => {
                console.log('All local data cleared');
              },
              (_: any, error: any) => handleError(error, { silent: true })
            );
          },
          (_: any, error: any) => handleError(error, { silent: true })
        );
      },
        (error: any) => reject(error),
        () => resolve());
    });
  }

  /**
   * Get conversation count by type
   */
  async getConversationCount(type?: ConversationType): Promise<number> {
    const db = await databaseService.getDatabase();

    return new Promise((resolve, reject) => {
      const query = type
        ? `SELECT COUNT(*) as count FROM conversations WHERE type = ?`
        : `SELECT COUNT(*) as count FROM conversations`;

      const params = type ? [type] : [];

      db.transaction((tx: any) => {
        tx.executeSql(
          query,
          params,
          (_: any, results: any) => {
            resolve(results.rows.item(0).count);
          },
          (_: any, error: any) => {
            handleError(error, { silent: true });
            reject(error);
          }
        );
      });
    });
  }
}

// Export singleton instance
export const chatStorageService = new ChatStorageService();
export default chatStorageService;
