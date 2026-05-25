import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
} from '@react-native-firebase/firestore';

export interface UserChat {
  id: string;
  prompt: string;
  response: string;
  createdAt: string;
}

const COLLECTION = (userId: string) =>
  collection(getFirestore(), 'users', userId, 'chats');

class UserChatService {
  /**
   * Save a prompt/response pair for a user.
   * addDoc always generates a unique Firestore document ID — never overwrites.
   * Returns the new document id.
   */
  async saveChat(userId: string, prompt: string, response: string): Promise<string> {
    if (!userId) throw new Error('UserChatService: userId is required.');

    const ref = await addDoc(COLLECTION(userId), {
      prompt,
      response,
      createdAt: new Date().toISOString(),
    });

    return ref.id;
  }

  /**
   * Fetch ALL chats for a user, ordered oldest → newest.
   * No pagination limit so every record is returned.
   */
  async getChats(userId: string): Promise<UserChat[]> {
    if (!userId) return [];

    try {
      const snapshot = await getDocs(
        query(COLLECTION(userId), orderBy('createdAt', 'asc'))
      );

      return snapshot.docs.map((doc: any) => {
        const data = doc.data();
        return {
          id: doc.id,
          prompt: data.prompt ?? '',
          response: data.response ?? '',
          createdAt: data.createdAt ?? '',
        };
      });
    } catch (error) {
      console.error('UserChatService.getChats error:', error);
      return [];
    }
  }
}

export const userChatService = new UserChatService();
export default userChatService;
