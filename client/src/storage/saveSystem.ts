import { AuctionRoomState, FranchiseId } from '@auction/shared';

export interface SavedAuctionSlot {
  id: string;
  name: string;
  updatedAt: number;
  selectedFranchise: FranchiseId | null;
  soldCount: number;
  unsoldCount: number;
  currentPlayerIndex: number;
  currentPlayerName: string;
  snapshot: Partial<AuctionRoomState>;
}

const DB_NAME = 'UltimateIPLAuctionDB';
const DB_VERSION = 1;
const STORE_SAVES = 'saved_auctions';
const AUTOSAVE_ID = 'autosave_latest';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_SAVES)) {
        db.createObjectStore(STORE_SAVES, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// Extract minimal clean serializable snapshot (omit 520-player static array to keep saves fast & compact)
export function extractSaveSnapshot(state: AuctionRoomState): Partial<AuctionRoomState> {
  return {
    roomId: state.roomId,
    roomName: state.roomName,
    mode: state.mode,
    status: state.status,
    config: state.config,
    currentLayout: state.currentLayout,
    currentPlayerIndex: state.currentPlayerIndex,
    currentBidAmountCrores: state.currentBidAmountCrores,
    currentHighestBidder: state.currentHighestBidder,
    bidHistory: state.bidHistory.slice(0, 40),
    timerSeconds: state.timerSeconds,
    maxTimerSeconds: state.maxTimerSeconds,
    teams: state.teams,
    soldPlayers: state.soldPlayers,
    unsoldPlayers: state.unsoldPlayers,
  };
}

export async function saveAuctionSlot(
  id: string,
  name: string,
  state: AuctionRoomState,
  selectedFranchise: FranchiseId | null
): Promise<SavedAuctionSlot> {
  const slot: SavedAuctionSlot = {
    id,
    name,
    updatedAt: Date.now(),
    selectedFranchise,
    soldCount: state.soldPlayers.length,
    unsoldCount: state.unsoldPlayers.length,
    currentPlayerIndex: state.currentPlayerIndex,
    currentPlayerName: state.currentPlayer?.name || 'Auction Complete',
    snapshot: extractSaveSnapshot(state),
  };

  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_SAVES, 'readwrite');
      tx.objectStore(STORE_SAVES).put(slot);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Fallback to localStorage if IndexedDB is restricted
    try {
      localStorage.setItem(`ipl_save_${id}`, JSON.stringify(slot));
    } catch {
      // ignore quota error
    }
  }
  return slot;
}

export async function autosaveAuction(
  state: AuctionRoomState,
  selectedFranchise: FranchiseId | null
): Promise<void> {
  await saveAuctionSlot(AUTOSAVE_ID, 'Latest Autosave Session', state, selectedFranchise);
}

export async function loadAutosave(): Promise<SavedAuctionSlot | null> {
  const all = await listSavedAuctions();
  return all.find((s) => s.id === AUTOSAVE_ID) || null;
}

export async function listSavedAuctions(): Promise<SavedAuctionSlot[]> {
  try {
    const db = await openDB();
    const rows = await new Promise<SavedAuctionSlot[]>((resolve, reject) => {
      const tx = db.transaction(STORE_SAVES, 'readonly');
      const req = tx.objectStore(STORE_SAVES).getAll();
      req.onsuccess = () => resolve((req.result as SavedAuctionSlot[]) || []);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return rows.sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    const fallback: SavedAuctionSlot[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('ipl_save_')) {
        try {
          fallback.push(JSON.parse(localStorage.getItem(k)!));
        } catch {
          // ignore
        }
      }
    }
    return fallback.sort((a, b) => b.updatedAt - a.updatedAt);
  }
}

export async function renameSavedAuction(id: string, newName: string): Promise<void> {
  const all = await listSavedAuctions();
  const target = all.find((s) => s.id === id);
  if (!target) return;
  target.name = newName;
  target.updatedAt = Date.now();
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_SAVES, 'readwrite');
      tx.objectStore(STORE_SAVES).put(target);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    try {
      localStorage.setItem(`ipl_save_${id}`, JSON.stringify(target));
    } catch {
      // ignore
    }
  }
}

export async function deleteSavedAuction(id: string): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_SAVES, 'readwrite');
      tx.objectStore(STORE_SAVES).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
  try {
    localStorage.removeItem(`ipl_save_${id}`);
  } catch {
    // ignore
  }
}

// Wake Lock Manager for 4-8+ hour uninterrupted auction sessions
class WakeLockManager {
  private sentinel: WakeLockSentinel | null = null;
  private activeRequested = false;

  public async enable(): Promise<boolean> {
    this.activeRequested = true;
    return this.requestLock();
  }

  public async disable(): Promise<void> {
    this.activeRequested = false;
    if (this.sentinel) {
      try {
        await this.sentinel.release();
      } catch {
        // ignore
      }
      this.sentinel = null;
    }
  }

  public async handleVisibilityReturn(): Promise<boolean> {
    if (this.activeRequested && document.visibilityState === 'visible') {
      return this.requestLock();
    }
    return false;
  }

  private async requestLock(): Promise<boolean> {
    if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) return false;
    try {
      this.sentinel = await navigator.wakeLock.request('screen');
      this.sentinel.addEventListener('release', () => {
        this.sentinel = null;
      });
      return true;
    } catch {
      return false;
    }
  }
}

export const wakeLockManager = new WakeLockManager();
