import { state } from './state.js';
import { saveData, loadData } from '../services/storageService.js';

// controle de midias locais com indexeddb
class MediaStorage {
  constructor() {
    this.dbName = "creative_archive_media";
    this.storeName = "assets";
    this.db = null;
  }

  init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, 1);

      request.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName);
        }
      };

      request.onsuccess = (e) => {
        this.db = e.target.result;
        resolve(this.db);
      };

      request.onerror = (e) => {
        console.error("IndexedDB opening failed:", e.target.error);
        reject(e.target.error);
      };
    });
  }

  saveMedia(file) {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject("Database not initialized");
        return;
      }
      const key = `file-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
      const transaction = this.db.transaction([this.storeName], "readwrite");
      const store = transaction.objectStore(this.storeName);
      const request = store.put(file, key);

      request.onsuccess = () => {
        resolve(key);
      };

      request.onerror = (e) => {
        reject(e.target.error);
      };
    });
  }

  getMedia(key) {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject("Database not initialized");
        return;
      }
      const transaction = this.db.transaction([this.storeName], "readonly");
      const store = transaction.objectStore(this.storeName);
      const request = store.get(key);

      request.onsuccess = (e) => {
        resolve(e.target.result); 
      };

      request.onerror = (e) => {
        reject(e.target.error);
      };
    });
  }

  deleteMedia(key) {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject("Database not initialized");
        return;
      }
      const transaction = this.db.transaction([this.storeName], "readwrite");
      const store = transaction.objectStore(this.storeName);
      const request = store.delete(key);

      request.onsuccess = () => {
        resolve();
      };

      request.onerror = (e) => {
        reject(e.target.error);
      };
    });
  }
}

export const mediaStorage = new MediaStorage();

// salvar estado com servico de persistencia
export function saveState() {
  saveData("creative_archive_pins", state.pins);
  saveData("creative_archive_collections", state.collections);
}
