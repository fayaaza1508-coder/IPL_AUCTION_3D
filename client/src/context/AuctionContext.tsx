import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import {
  AuctionRoomState,
  AuctionConfig,
  FranchiseId,
  FRANCHISES,
} from '@auction/shared';
import { soundEngine, AudioSettings } from '../audio/soundEngine';
import {
  autosaveAuction,
  loadAutosave,
  saveAuctionSlot,
  SavedAuctionSlot,
  wakeLockManager,
} from '../storage/saveSystem';
import confetti from 'canvas-confetti';

export type CameraMode = 'OVERVIEW' | 'STAGE' | 'AUCTIONEER' | 'SUSPENSE_BIDDER' | 'FREE';

export type ActiveMenuPanel =
  | 'BIDDING'
  | 'TEAM_PURSE'
  | 'TEAM_SQUADS'
  | 'PLAYER_STATS'
  | 'PLAYER_HISTORY'
  | 'SETS_POOLS'
  | 'SOLD_UNSOLD'
  | 'BID_LOG'
  | 'TEAM_NEEDS'
  | 'PLAYER_SEARCH'
  | 'PLAYER_COMPARE'
  | 'AUCTION_SETTINGS'
  | 'AUDIO_CAMERA_SETTINGS'
  | 'SAVE_RESUME'
  | 'MULTIPLAYER'
  | 'AUCTION_SUMMARY';

interface AuctionContextType {
  state: AuctionRoomState | null;
  isConnected: boolean;
  userId: string;
  userName: string;
  setUserName: (name: string) => void;
  isHost: boolean;
  isTeamLocked: boolean;
  selectedFranchise: FranchiseId;
  cameraMode: CameraMode;
  autoSuspenseCamera: boolean;
  setAutoSuspenseCamera: (enabled: boolean) => void;
  setCameraMode: (mode: CameraMode) => void;
  selectFranchise: (id: FranchiseId) => void;
  placeBid: (requestedAmount?: number) => void;
  startAuction: () => void;
  togglePause: () => void;
  updateConfig: (config: Partial<AuctionConfig>) => void;
  resetAuction: (config?: Partial<AuctionConfig>) => void;
  createRoom: (roomName: string, config?: Partial<AuctionConfig>) => Promise<string | null>;
  joinRoom: (roomId: string) => void;
  getInviteUrl: () => string;
  bidError: string | null;
  activeBidAlert: string | null;
  soldOverlayData: { player: any; franchiseId: FranchiseId; amountCrores: number } | null;
  unsoldOverlayData: { player: any } | null;
  activePanel: ActiveMenuPanel;
  setActivePanel: (panel: ActiveMenuPanel) => void;
  audioSettings: AudioSettings;
  updateAudioSettings: (partial: Partial<AudioSettings>) => void;
  pendingResumeSlot: SavedAuctionSlot | null;
  dismissResumePrompt: () => void;
  resumeFromSlot: (slot: SavedAuctionSlot) => void;
  manualSaveAuction: (name: string) => Promise<void>;
  wakeLockActive: boolean;
}

const AuctionContext = createContext<AuctionContextType | null>(null);

function getOrCreateUserId(): string {
  try {
    const existing = localStorage.getItem('ipl_auction_user_id');
    if (existing) return existing;
    const fresh = 'user_' + Math.random().toString(36).substring(2, 9);
    localStorage.setItem('ipl_auction_user_id', fresh);
    return fresh;
  } catch {
    return 'user_' + Math.random().toString(36).substring(2, 9);
  }
}

function getInitialUserName(): string {
  try {
    return localStorage.getItem('ipl_auction_user_name') || 'Player ' + Math.floor(100 + Math.random() * 899);
  } catch {
    return 'Player 1';
  }
}

export const AuctionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuctionRoomState | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [userName, setUserNameState] = useState<string>(getInitialUserName);
  const [selectedFranchise, setSelectedFranchise] = useState<FranchiseId>('CSK');
  const [cameraMode, setCameraMode] = useState<CameraMode>('OVERVIEW');
  const [autoSuspenseCamera, setAutoSuspenseCamera] = useState<boolean>(true);
  const [activeBidAlert, setActiveBidAlert] = useState<string | null>(null);
  const [bidError, setBidError] = useState<string | null>(null);
  const [soldOverlayData, setSoldOverlayData] = useState<{ player: any; franchiseId: FranchiseId; amountCrores: number } | null>(null);
  const [unsoldOverlayData, setUnsoldOverlayData] = useState<{ player: any } | null>(null);
  const [activePanel, setActivePanel] = useState<ActiveMenuPanel>('BIDDING');
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(() => soundEngine.getSettings());
  const [pendingResumeSlot, setPendingResumeSlot] = useState<SavedAuctionSlot | null>(null);
  const [wakeLockActive, setWakeLockActive] = useState<boolean>(false);

  const socketRef = useRef<Socket | null>(null);
  const prevStateRef = useRef<AuctionRoomState | null>(null);
  const stateRef = useRef<AuctionRoomState | null>(null);
  const selectedFranchiseRef = useRef<FranchiseId>(selectedFranchise);
  const autoSuspenseRef = useRef<boolean>(autoSuspenseCamera);
  const userIdRef = useRef<string>(getOrCreateUserId());
  const userNameRef = useRef<string>(userName);

  const setUserName = useCallback((name: string) => {
    setUserNameState(name);
    userNameRef.current = name;
    try {
      localStorage.setItem('ipl_auction_user_name', name);
    } catch {
      // ignore
    }
    if (socketRef.current && stateRef.current) {
      socketRef.current.emit('join_room', {
        roomId: stateRef.current.roomId,
        franchiseId: stateRef.current.status === 'WAITING' ? selectedFranchiseRef.current : undefined,
        userName: name,
        userId: userIdRef.current,
      });
    }
  }, []);

  useEffect(() => {
    selectedFranchiseRef.current = selectedFranchise;
  }, [selectedFranchise]);

  useEffect(() => {
    autoSuspenseRef.current = autoSuspenseCamera;
  }, [autoSuspenseCamera]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        wakeLockManager.handleVisibilityReturn().then((ok) => {
          if (ok) setWakeLockActive(true);
        });
      } else if (stateRef.current) {
        autosaveAuction(stateRef.current, selectedFranchiseRef.current).catch(() => {});
      }
    };

    const handleBeforeUnload = () => {
      if (stateRef.current) {
        autosaveAuction(stateRef.current, selectedFranchiseRef.current).catch(() => {});
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('beforeunload', handleBeforeUnload);

    const autosaveTimer = setInterval(() => {
      if (
        stateRef.current &&
        (stateRef.current.soldPlayers.length > 0 ||
          stateRef.current.bidHistory.length > 0 ||
          stateRef.current.currentPlayerIndex > 0)
      ) {
        autosaveAuction(stateRef.current, selectedFranchiseRef.current).catch(() => {});
      }
    }, 12000);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      clearInterval(autosaveTimer);
      wakeLockManager.disable();
    };
  }, []);

  useEffect(() => {
    loadAutosave()
      .then((slot) => {
        if (slot && (slot.soldCount > 0 || slot.currentPlayerIndex > 0)) {
          setPendingResumeSlot(slot);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    // Check URL invite query param (?room=room_XXXXXX)
    const params = new URLSearchParams(window.location.search);
    const inviteRoomId = params.get('room') || undefined;

    const socket = io('/', {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      const targetRoomId = stateRef.current?.roomId || inviteRoomId;
      socket.emit('join_room', {
        roomId: targetRoomId,
        userName: userNameRef.current,
        userId: userIdRef.current,
      });
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    socket.on('error_message', ({ message }: { message: string }) => {
      setBidError(message);
      setTimeout(() => setBidError(null), 4000);
    });

    socket.on('bid_rejected', ({ error }: { error: string }) => {
      setBidError(error || 'Action rejected');
      setTimeout(() => setBidError(null), 3200);
    });

    socket.on('room_state_update', (newState: AuctionRoomState) => {
      const prev = prevStateRef.current;
      prevStateRef.current = newState;
      stateRef.current = newState;
      setState(newState);

      // Sync my locked franchise from server participant list
      const me = newState.participants?.find((p) => p.userId === userIdRef.current);
      if (me && me.franchiseId && me.franchiseId !== selectedFranchiseRef.current) {
        setSelectedFranchise(me.franchiseId);
      }

      if (prev) {
        if (newState.currentBidAmountCrores > prev.currentBidAmountCrores && newState.currentHighestBidder) {
          setActiveBidAlert(
            `₹${newState.currentBidAmountCrores.toFixed(2)} Cr — ${FRANCHISES[newState.currentHighestBidder].name}`
          );
          setTimeout(() => setActiveBidAlert(null), 2200);
        }

        if (
          (newState.status === 'BIDDING' || newState.status === 'FINAL_CALL') &&
          newState.timerSeconds !== prev.timerSeconds
        ) {
          soundEngine.playCountdownTick(newState.timerSeconds);
        }

        if (autoSuspenseRef.current && cameraMode !== 'FREE') {
          if (newState.status === 'FINAL_CALL' && newState.currentHighestBidder && newState.timerSeconds <= 5) {
            setCameraMode('SUSPENSE_BIDDER');
          } else if (newState.status === 'BIDDING' && newState.timerSeconds > 5 && prev.status === 'FINAL_CALL') {
            setCameraMode('OVERVIEW');
          }
        }

        if (
          newState.status === 'SOLD' &&
          prev.status !== 'SOLD' &&
          newState.currentPlayer &&
          newState.currentHighestBidder
        ) {
          setSoldOverlayData({
            player: newState.currentPlayer,
            franchiseId: newState.currentHighestBidder,
            amountCrores: newState.currentBidAmountCrores,
          });
          confetti({
            particleCount: 90,
            spread: 80,
            origin: { y: 0.6 },
          });
          autosaveAuction(newState, selectedFranchiseRef.current).catch(() => {});
          setTimeout(() => {
            setSoldOverlayData(null);
            if (autoSuspenseRef.current) setCameraMode('OVERVIEW');
          }, 3400);
        }

        if (newState.status === 'UNSOLD' && prev.status !== 'UNSOLD' && newState.currentPlayer) {
          setUnsoldOverlayData({ player: newState.currentPlayer });
          autosaveAuction(newState, selectedFranchiseRef.current).catch(() => {});
          setTimeout(() => {
            setUnsoldOverlayData(null);
            if (autoSuspenseRef.current) setCameraMode('OVERVIEW');
          }, 2500);
        }

        if (newState.currentPlayer?.id !== prev.currentPlayer?.id && autoSuspenseRef.current) {
          setCameraMode('OVERVIEW');
        }
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const isTeamLocked = Boolean(state && state.status !== 'WAITING');
  const isHost = Boolean(
    state && (state.hostUserId === userIdRef.current || state.hostUserId === 'host_admin')
  );

  const selectFranchise = useCallback(
    (id: FranchiseId) => {
      if (stateRef.current && stateRef.current.status !== 'WAITING') {
        setBidError('Teams are locked once the auction has started!');
        setTimeout(() => setBidError(null), 2800);
        return;
      }
      setSelectedFranchise(id);
      if (socketRef.current && stateRef.current) {
        socketRef.current.emit('select_franchise', {
          roomId: stateRef.current.roomId,
          franchiseId: id,
          userName: userNameRef.current,
          userId: userIdRef.current,
        });
      }
    },
    []
  );

  const placeBid = useCallback(
    (requestedAmount?: number) => {
      if (!socketRef.current || !selectedFranchise) return;
      socketRef.current.emit('place_bid', {
        roomId: stateRef.current?.roomId,
        franchiseId: selectedFranchise,
        requestedAmount,
        userId: userIdRef.current,
      });
    },
    [selectedFranchise]
  );

  const startAuction = useCallback(() => {
    if (!socketRef.current || !stateRef.current) return;
    wakeLockManager.enable().then((ok) => setWakeLockActive(ok));
    socketRef.current.emit('start_auction', {
      roomId: stateRef.current.roomId,
      userId: userIdRef.current,
    });
  }, []);

  const togglePause = useCallback(() => {
    if (!socketRef.current || !stateRef.current) return;
    socketRef.current.emit('toggle_pause', { roomId: stateRef.current.roomId });
  }, []);

  const updateConfig = useCallback((config: Partial<AuctionConfig>) => {
    if (!socketRef.current || !stateRef.current) return;
    socketRef.current.emit('update_config', { roomId: stateRef.current.roomId, config });
  }, []);

  const resetAuction = useCallback((config?: Partial<AuctionConfig>) => {
    if (!socketRef.current || !stateRef.current) return;
    socketRef.current.emit('reset_auction', { roomId: stateRef.current.roomId, config });
  }, []);

  const createRoom = useCallback(async (roomName: string, config?: Partial<AuctionConfig>): Promise<string | null> => {
    try {
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomName,
          hostUserId: userIdRef.current,
          mode: 'MEGA_AUCTION',
          layout: 'REFERENCE_343',
          config,
        }),
      });
      const data = await res.json();
      if (data.roomId && socketRef.current) {
        // Update URL cleanly without reload so user can immediately copy link
        const url = new URL(window.location.href);
        url.searchParams.set('room', data.roomId);
        window.history.replaceState({}, '', url.toString());

        socketRef.current.emit('join_room', {
          roomId: data.roomId,
          userName: userNameRef.current,
          userId: userIdRef.current,
        });
        return data.roomId;
      }
      return null;
    } catch {
      return null;
    }
  }, []);

  const joinRoom = useCallback((roomId: string) => {
    if (!socketRef.current || !roomId.trim()) return;
    const cleanId = roomId.trim();
    const url = new URL(window.location.href);
    url.searchParams.set('room', cleanId);
    window.history.replaceState({}, '', url.toString());

    socketRef.current.emit('join_room', {
      roomId: cleanId,
      userName: userNameRef.current,
      userId: userIdRef.current,
    });
  }, []);

  const getInviteUrl = useCallback(() => {
    const rid = stateRef.current?.roomId || '';
    const url = new URL(window.location.origin);
    if (rid) url.searchParams.set('room', rid);
    return url.toString();
  }, []);

  const updateAudioSettings = useCallback((partial: Partial<AudioSettings>) => {
    const next = soundEngine.updateSettings(partial);
    setAudioSettings(next);
  }, []);

  const dismissResumePrompt = useCallback(() => {
    setPendingResumeSlot(null);
  }, []);

  const resumeFromSlot = useCallback((slot: SavedAuctionSlot) => {
    if (slot.selectedFranchise) {
      setSelectedFranchise(slot.selectedFranchise);
    }
    if (socketRef.current && stateRef.current) {
      socketRef.current.emit('restore_state', {
        roomId: stateRef.current.roomId,
        savedState: slot.snapshot,
      });
    }
    wakeLockManager.enable().then((ok) => setWakeLockActive(ok));
    setPendingResumeSlot(null);
  }, []);

  const manualSaveAuction = useCallback(async (name: string) => {
    if (!stateRef.current) return;
    const slotId = 'save_' + Date.now();
    await saveAuctionSlot(
      slotId,
      name || `Auction Save (${stateRef.current.soldPlayers.length} Sold)`,
      stateRef.current,
      selectedFranchiseRef.current
    );
  }, []);

  return (
    <AuctionContext.Provider
      value={{
        state,
        isConnected,
        userId: userIdRef.current,
        userName,
        setUserName,
        isHost,
        isTeamLocked,
        selectedFranchise,
        cameraMode,
        autoSuspenseCamera,
        setAutoSuspenseCamera,
        setCameraMode,
        selectFranchise,
        placeBid,
        startAuction,
        togglePause,
        updateConfig,
        resetAuction,
        createRoom,
        joinRoom,
        getInviteUrl,
        bidError,
        activeBidAlert,
        soldOverlayData,
        unsoldOverlayData,
        activePanel,
        setActivePanel,
        audioSettings,
        updateAudioSettings,
        pendingResumeSlot,
        dismissResumePrompt,
        resumeFromSlot,
        manualSaveAuction,
        wakeLockActive,
      }}
    >
      {children}
    </AuctionContext.Provider>
  );
};

export const useAuction = () => {
  const context = useContext(AuctionContext);
  if (!context) {
    throw new Error('useAuction must be used within an AuctionProvider');
  }
  return context;
};
