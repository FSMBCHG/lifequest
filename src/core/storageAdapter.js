/**
 * StorageAdapter abstraction for LifeQuest OS.
 * Preserves exact existing localStorage and IndexedDB keys for 100% backward compatibility
 * while keeping a clean seam for future cloud sync or multi-user backends.
 */
export const STORAGE_KEYS = Object.freeze({
  PRIMARY: 'lifequest_os_v3_cyber_samurai',
  BACKUP_PREV: 'lifequest_os_v3_backup_prev',
  CORRUPT_RAW: 'lifequest_os_v3_corrupt_raw',
  IDB_NAME: 'LifeQuestCyberDB',
  IDB_STORE: 'state',
});

export class LocalIdbStorageAdapter {
  constructor(keys = STORAGE_KEYS) {
    this.keys = keys;
    this._cachedIdb = null;
    this._idbOpenPromise = null;
  }

  getItem(key) {
    try {
      return localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  setItem(key, value) {
    localStorage.setItem(key, value);
  }

  removeItem(key) {
    try {
      localStorage.removeItem(key);
    } catch (_) {}
  }

  openDb() {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      return Promise.resolve(null);
    }
    if (this._cachedIdb) return Promise.resolve(this._cachedIdb);
    if (this._idbOpenPromise) return this._idbOpenPromise;

    this._idbOpenPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(this.keys.IDB_NAME, 1);
        req.onupgradeneeded = (ev) => {
          const db = ev.target.result;
          if (!db.objectStoreNames.contains(this.keys.IDB_STORE)) {
            db.createObjectStore(this.keys.IDB_STORE);
          }
        };
        req.onsuccess = (ev) => {
          this._cachedIdb = ev.target.result;
          this._cachedIdb.onclose = () => {
            this._cachedIdb = null;
            this._idbOpenPromise = null;
          };
          resolve(this._cachedIdb);
        };
        req.onerror = () => {
          this._idbOpenPromise = null;
          resolve(null);
        };
      } catch (_) {
        this._idbOpenPromise = null;
        resolve(null);
      }
    });
    return this._idbOpenPromise;
  }

  async getIdb(key) {
    const db = await this.openDb();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const req = db.transaction(this.keys.IDB_STORE, 'readonly').objectStore(this.keys.IDB_STORE).get(key);
        req.onsuccess = () => resolve(req.result ?? null);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
  }

  async putIdb(key, value) {
    const db = await this.openDb();
    if (!db) return false;
    try {
      db.transaction(this.keys.IDB_STORE, 'readwrite').objectStore(this.keys.IDB_STORE).put(value, key);
      return true;
    } catch (_) {
      return false;
    }
  }
}

export const defaultStorageAdapter = new LocalIdbStorageAdapter();
let activeStorageAdapter = defaultStorageAdapter;

export function getStorageAdapter() {
  return activeStorageAdapter;
}

export function setStorageAdapter(adapter) {
  activeStorageAdapter = adapter || defaultStorageAdapter;
  if (typeof window !== 'undefined') {
    window.__LQ_STORAGE__ = activeStorageAdapter;
  }
}
