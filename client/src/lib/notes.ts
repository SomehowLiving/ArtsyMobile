import CryptoJS from "crypto-js";

const DB_NAME = "empath_notes";
const DB_VERSION = 1;
const STORE_NAME = "notes";

interface EncryptedNote {
  sessionId: number;
  encrypted: string;
  timestamp: number;
}

class NotesDB {
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "sessionId" });
        }
      };
    });
  }

  async put(note: EncryptedNote): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const request = store.put(note);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async get(sessionId: number): Promise<EncryptedNote | null> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const request = store.get(sessionId);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async getAll(): Promise<EncryptedNote[]> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
}

const notesDB = new NotesDB();

export class NotesService {
  deriveKeyFromSignature(signature: string): string {
    return CryptoJS.SHA256(signature).toString();
  }

  async saveNote(
    sessionId: number,
    content: string,
    encryptionKey: string
  ): Promise<void> {
    const encrypted = CryptoJS.AES.encrypt(content, encryptionKey).toString();

    await notesDB.put({
      sessionId,
      encrypted,
      timestamp: Date.now(),
    });
  }

  async readNote(
    sessionId: number,
    encryptionKey: string
  ): Promise<string | null> {
    const note = await notesDB.get(sessionId);
    if (!note) return null;

    const decrypted = CryptoJS.AES.decrypt(note.encrypted, encryptionKey);
    return decrypted.toString(CryptoJS.enc.Utf8);
  }

  async getAllNotes(): Promise<
    Array<{ sessionId: number; timestamp: number }>
  > {
    const notes = await notesDB.getAll();
    return notes.map((n) => ({
      sessionId: n.sessionId,
      timestamp: n.timestamp,
    }));
  }

  getContentHash(encrypted: string): string {
    return CryptoJS.SHA256(encrypted).toString();
  }
}

export const notesService = new NotesService();
