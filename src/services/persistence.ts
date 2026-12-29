import { isNativeApp } from '../lib/native';
import type { MovaDatabase } from '../types/mova';
import { clearNativeStore, readNativeStore, writeNativeStore } from './nativeStore';

/**
 * Single asynchronous layer between the app and wherever the data is kept.
 * In the browser that is IndexedDB, with localStorage as a fallback. In the
 * iPhone and Android app it is a file, see nativeStore.ts.
 */

const LEGACY_KEY = 'mova_app_db_v1';
/** Set once the data lives in IndexedDB, so a failed open is never mistaken for "no data". */
const MIGRATED_KEY = 'mova_storage_idb';
const IDB_NAME = 'mova';
const IDB_STORE = 'kv';
const IDB_KEY = 'database';

export type SaveStatus = 'ok' | 'failed';

let idb: IDBDatabase | null = null;
let usesIndexedDb = false;
let lastWriteSeq = 0;
let saveStatus: SaveStatus = 'ok';
const listeners = new Set<() => void>();

export function getSaveStatus(): SaveStatus {
  return saveStatus;
}

export function subscribeSaveStatus(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function reportWrite(seq: number, status: SaveStatus) {
  if (seq !== lastWriteSeq || status === saveStatus) return;
  saveStatus = status;
  listeners.forEach((listener) => listener());
}

function openIndexedDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(IDB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(IDB_STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function idbGet(source: IDBDatabase): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const request = source.transaction(IDB_STORE).objectStore(IDB_STORE).get(IDB_KEY);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function idbRun(source: IDBDatabase, action: (store: IDBObjectStore) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = source.transaction(IDB_STORE, 'readwrite');
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
    action(tx.objectStore(IDB_STORE));
  });
}

/** Runs a write, reopening the connection once if the browser had closed it. */
async function idbWrite(action: (store: IDBObjectStore) => void): Promise<void> {
  try {
    if (!idb) throw new DOMException('Connection closed', 'InvalidStateError');
    await idbRun(idb, action);
  } catch (error) {
    if (!(error instanceof DOMException) || error.name !== 'InvalidStateError') throw error;
    idb = await openIndexedDb();
    await idbRun(idb, action);
  }
}

function readLegacy(): unknown {
  const raw = window.localStorage.getItem(LEGACY_KEY);
  if (!raw) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

/**
 * Opens the store and returns the saved data, or undefined if there is none.
 * Rejects when saved data exists but cannot be read, so callers never start
 * from scratch on top of it.
 */
export async function readPersisted(): Promise<unknown> {
  if (isNativeApp) return readNativeStore();

  let migrated = false;
  try {
    migrated = window.localStorage.getItem(MIGRATED_KEY) === '1';
  } catch {
    // localStorage unavailable: IndexedDB is tried below
  }

  try {
    idb = await openIndexedDb();
    const stored = await idbGet(idb);
    usesIndexedDb = true;
    if (stored !== undefined) return stored;

    const legacy = readLegacy();
    if (legacy === undefined) return undefined;
    await idbRun(idb, (store) => store.put(legacy, IDB_KEY));
    window.localStorage.setItem(MIGRATED_KEY, '1');
    window.localStorage.removeItem(LEGACY_KEY);
    return legacy;
  } catch (error) {
    if (migrated) throw error;
    usesIndexedDb = false;
    try {
      return readLegacy();
    } catch {
      return undefined;
    }
  }
}

export function writePersisted(db: MovaDatabase): void {
  lastWriteSeq += 1;
  const seq = lastWriteSeq;

  if (isNativeApp) {
    writeNativeStore(db).then(
      () => reportWrite(seq, 'ok'),
      () => reportWrite(seq, 'failed'),
    );
    return;
  }

  if (!usesIndexedDb) {
    try {
      window.localStorage.setItem(LEGACY_KEY, JSON.stringify(db));
      reportWrite(seq, 'ok');
    } catch {
      reportWrite(seq, 'failed');
    }
    return;
  }

  idbWrite((store) => store.put(db, IDB_KEY)).then(
    () => {
      try {
        window.localStorage.setItem(MIGRATED_KEY, '1');
      } catch {
        // the marker is only a safety hint
      }
      reportWrite(seq, 'ok');
    },
    () => reportWrite(seq, 'failed'),
  );
}

/** Removes the saved data. Rejects if it could not be removed. */
export async function clearPersisted(): Promise<void> {
  lastWriteSeq += 1;
  const seq = lastWriteSeq;
  if (isNativeApp) {
    await clearNativeStore();
  } else if (usesIndexedDb) {
    await idbWrite((store) => store.delete(IDB_KEY));
  }
  const keys = Object.keys(window.localStorage).filter((key) => key.startsWith('mova_'));
  keys.forEach((key) => window.localStorage.removeItem(key));
  reportWrite(seq, 'ok');
}
