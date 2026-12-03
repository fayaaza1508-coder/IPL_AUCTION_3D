import { 
  FranchiseId, 
  PlayerRecord, 
  AuctionRoomState, 
  AuctionConfig,
  BidRecord, 
  TeamSquadState, 
  RoomParticipant,
  AUCTION_RULES, 
  FRANCHISE_IDS, 
  getMinimumBidIncrement, 
  ArenaLayoutType, 
  AuctionMode, 
  ALL_VERIFIED_PLAYERS 
} from '@auction/shared';
import { v4 as uuidv4 } from 'uuid';
import { getVerifiedPlayerPortrait } from '../services/portraitService';

export class AuctionEngine {
  public state: AuctionRoomState;
  private timerInterval: NodeJS.Timeout | null = null;
  private onStateChangeCallback: (state: AuctionRoomState) => void;
  private onEventCallback: (eventName: string, data: any) => void;

  constructor(
    roomId: string, 
    roomName: string, 
    hostUserId: string, 
    mode: AuctionMode = 'MEGA_AUCTION',
    layout: ArenaLayoutType = 'REFERENCE_343',
    onStateChange: (state: AuctionRoomState) => void,
    onEvent: (eventName: string, data: any) => void,
    customConfig?: Partial<AuctionConfig>
  ) {
    this.onStateChangeCallback = onStateChange;
    this.onEventCallback = onEvent;

    const config: AuctionConfig = {
      initialPurseCrores: customConfig?.initialPurseCrores ?? AUCTION_RULES.TOTAL_PURSE_CRORES,
      minSquadSize: customConfig?.minSquadSize ?? AUCTION_RULES.MIN_SQUAD_SIZE,
      maxSquadSize: customConfig?.maxSquadSize ?? AUCTION_RULES.MAX_SQUAD_SIZE,
      maxOverseasPlayers: customConfig?.maxOverseasPlayers ?? AUCTION_RULES.MAX_OVERSEAS_PLAYERS,
      bidTimerSeconds: customConfig?.bidTimerSeconds ?? AUCTION_RULES.DEFAULT_BID_TIMER_SECONDS,
      finalCallTimerSeconds: customConfig?.finalCallTimerSeconds ?? AUCTION_RULES.FINAL_CALL_TIMER_SECONDS,
    };

    const initialTeams = this.createInitialTeams(config);
    const pool = this.buildPoolForMode(mode);
    const firstPlayer = pool.length > 0 ? pool[0] : null;

    this.state = {
      roomId,
      roomName,
      hostUserId,
      participants: [],
      mode,
      status: 'WAITING',
      config,
      currentLayout: layout,
      currentPlayerIndex: 0,
      playerPool: pool,
      currentPlayer: firstPlayer,
      currentBidAmountCrores: firstPlayer ? firstPlayer.basePriceCrores : 2.0,
      currentHighestBidder: null,
      bidHistory: [],
      timerSeconds: config.bidTimerSeconds,
      maxTimerSeconds: config.bidTimerSeconds,
      finalCallStage: 0,
      teams: initialTeams,
      soldPlayers: [],
      unsoldPlayers: [],
      isPaused: false,
      activeHandRaiseEvent: null,
      commentaryLog: [
        {
          id: uuidv4(),
          text: `Grand IPL Auction Arena Ready. ${firstPlayer ? firstPlayer.name + ' on the podium.' : 'Ready to start.'}`,
          timestamp: Date.now(),
          type: 'INFO'
        }
      ]
    };
  }

  private createInitialTeams(config: AuctionConfig): Record<FranchiseId, TeamSquadState> {
    const initialTeams: Record<FranchiseId, TeamSquadState> = {} as any;
    const strategies: ('AGGRESSIVE' | 'BALANCED' | 'STAR_HUNTER' | 'VALUE_FOCUSED' | 'BOWLER_CENTRIC')[] = [
      'BALANCED', 'STAR_HUNTER', 'AGGRESSIVE', 'VALUE_FOCUSED', 'BOWLER_CENTRIC'
    ];
    FRANCHISE_IDS.forEach((id, idx) => {
      initialTeams[id] = {
        franchiseId: id,
        initialPurseCrores: config.initialPurseCrores,
        remainingPurseCrores: config.initialPurseCrores,
        spentPurseCrores: 0,
        players: [],
        purchasePrices: {},
        overseasCount: 0,
        totalSquadCount: 0,
        rtmCardsRemaining: 2,
        isAI: true,
        aiDifficulty: 'EXPERT',
        aiStrategy: strategies[idx % strategies.length]
      };
    });
    return initialTeams;
  }

  private buildPoolForMode(mode: AuctionMode): PlayerRecord[] {
    let pool: PlayerRecord[] = [...ALL_VERIFIED_PLAYERS];
    if (mode === 'LEGENDS') {
      pool = pool.filter((p) => p.tier === 'Legend');
    } else if (mode === 'MINI_AUCTION') {
      pool = pool.slice(0, 100);
    }
    return pool;
  }

  public updateConfig(newConfig: Partial<AuctionConfig>): void {
    this.state.config = { ...this.state.config, ...newConfig };
    if (this.state.status === 'WAITING') {
      FRANCHISE_IDS.forEach((id) => {
        const team = this.state.teams[id];
        team.initialPurseCrores = this.state.config.initialPurseCrores;
        team.remainingPurseCrores = Number((this.state.config.initialPurseCrores - team.spentPurseCrores).toFixed(2));
      });
      this.state.timerSeconds = this.state.config.bidTimerSeconds;
      this.state.maxTimerSeconds = this.state.config.bidTimerSeconds;
    }
    this.addCommentary(`Auction rules updated: Purse ₹${this.state.config.initialPurseCrores} Cr, Max Squad ${this.state.config.maxSquadSize}.`, 'INFO');
    this.broadcast();
  }

  public startAuction(requesterUserId?: string): { success: boolean; error?: string } {
    if (this.state.playerPool.length === 0) return { success: false, error: 'Empty player pool' };
    if (
      requesterUserId &&
      this.state.hostUserId !== 'host_admin' &&
      this.state.hostUserId !== requesterUserId
    ) {
      return { success: false, error: 'Only the room host can start the auction.' };
    }
    const player = this.state.playerPool[this.state.currentPlayerIndex] || this.state.playerPool[0];
    this.state.currentPlayer = player;
    this.state.currentBidAmountCrores = player.basePriceCrores;
    this.state.status = 'BIDDING';
    this.state.timerSeconds = this.state.config.bidTimerSeconds;
    this.state.maxTimerSeconds = this.state.config.bidTimerSeconds;
    this.state.isPaused = false;

    // Pre-fetch portrait for current and next 2 players
    for (let i = 0; i < 3; i++) {
      const p = this.state.playerPool[this.state.currentPlayerIndex + i];
      if (p) getVerifiedPlayerPortrait(p).catch(() => {});
    }

    this.addCommentary(
      `Bidding OPEN for ${player.name} (${player.role}, ${player.nationality}) — Base ₹${player.basePriceCrores.toFixed(2)} Cr.`,
      'AUCTIONEER'
    );
    this.startTimerLoop();
    this.broadcast();
    this.onEventCallback('BIDDING_OPEN', { player, basePrice: player.basePriceCrores });
    return { success: true };
  }

  public presentNextPlayer(): void {
    if (this.state.currentPlayerIndex >= this.state.playerPool.length) {
      this.state.status = 'COMPLETED';
      if (this.timerInterval) clearInterval(this.timerInterval);
      this.addCommentary('The IPL Auction has concluded! All player sets completed.', 'AUCTIONEER');
      this.broadcast();
      return;
    }

    const player = this.state.playerPool[this.state.currentPlayerIndex];
    this.state.currentPlayer = player;
    this.state.status = 'BIDDING';
    this.state.currentBidAmountCrores = player.basePriceCrores;
    this.state.currentHighestBidder = null;
    this.state.bidHistory = [];
    this.state.finalCallStage = 0;
    this.state.timerSeconds = this.state.config.bidTimerSeconds;
    this.state.maxTimerSeconds = this.state.config.bidTimerSeconds;
    this.state.activeHandRaiseEvent = null;

    // Pre-warm upcoming player portraits
    for (let i = 1; i <= 2; i++) {
      const nextP = this.state.playerPool[this.state.currentPlayerIndex + i];
      if (nextP) getVerifiedPlayerPortrait(nextP).catch(() => {});
    }

    this.addCommentary(
      `Next on podium: ${player.name} (${player.role}, ${player.nationality}). Base ₹${player.basePriceCrores.toFixed(2)} Cr.`,
      'AUCTIONEER'
    );
    this.startTimerLoop();
    this.broadcast();
    this.onEventCallback('BIDDING_OPEN', { player, basePrice: player.basePriceCrores });
  }

  public placeBid(
    franchiseId: FranchiseId,
    requestedAmount?: number,
    requesterUserId?: string
  ): { success: boolean; error?: string } {
    if (this.state.isPaused) {
      return { success: false, error: 'Auction is currently paused.' };
    }
    if (this.state.status !== 'BIDDING' && this.state.status !== 'FINAL_CALL') {
      return { success: false, error: 'Auction has not started yet. Host must start the auction.' };
    }
    const targetTeamCheck = this.state.teams[franchiseId];
    if (
      requesterUserId &&
      targetTeamCheck &&
      !targetTeamCheck.isAI &&
      targetTeamCheck.assignedUserId &&
      targetTeamCheck.assignedUserId !== requesterUserId
    ) {
      return { success: false, error: `You cannot bid for ${franchiseId} — it is controlled by another player.` };
    }
    if (this.state.currentHighestBidder === franchiseId) {
      return { success: false, error: 'Your franchise already holds the highest bid.' };
    }

    const player = this.state.currentPlayer;
    if (!player) {
      return { success: false, error: 'No active player on the stage.' };
    }

    const team = this.state.teams[franchiseId];
    if (!team) {
      return { success: false, error: 'Invalid franchise ID.' };
    }

    const { maxSquadSize, maxOverseasPlayers, minSquadSize, bidTimerSeconds } = this.state.config;

    if (team.totalSquadCount >= maxSquadSize) {
      return { success: false, error: `Squad capacity reached (Max ${maxSquadSize} players).` };
    }

    if (player.isOverseas && team.overseasCount >= maxOverseasPlayers) {
      return { success: false, error: `Overseas quota filled (Max ${maxOverseasPlayers} overseas).` };
    }

    let targetAmount: number;
    if (this.state.currentHighestBidder === null) {
      targetAmount = player.basePriceCrores;
    } else {
      const minIncrement = getMinimumBidIncrement(this.state.currentBidAmountCrores);
      targetAmount = Number((this.state.currentBidAmountCrores + minIncrement).toFixed(2));
    }

    if (requestedAmount && requestedAmount > targetAmount) {
      targetAmount = Number(requestedAmount.toFixed(2));
    }

    const minSlotsToFill = Math.max(0, minSquadSize - (team.totalSquadCount + 1));
    const reserveNeeded = minSlotsToFill * 0.20;
    if (team.remainingPurseCrores - targetAmount < reserveNeeded) {
      return { 
        success: false, 
        error: `Insufficient purse. Need ₹${targetAmount.toFixed(2)} Cr + ₹${reserveNeeded.toFixed(2)} Cr reserve.` 
      };
    }

    this.state.currentBidAmountCrores = targetAmount;
    this.state.currentHighestBidder = franchiseId;
    this.state.status = 'BIDDING';
    this.state.finalCallStage = 0;
    this.state.timerSeconds = bidTimerSeconds;

    // Rotate across all 6 management characters (0..5)
    const charIndex = Math.floor(Math.random() * 6);
    const gestures: ('hand_raise' | 'paddle_raise' | 'confident_nod' | 'aggressive_point')[] = [
      'hand_raise', 'paddle_raise', 'confident_nod', 'aggressive_point'
    ];
    const gesture = gestures[Math.floor(Math.random() * gestures.length)];

    const bidRecord: BidRecord = {
      id: uuidv4(),
      playerId: player.id,
      franchiseId,
      amountCrores: targetAmount,
      timestamp: Date.now(),
      bidderCharacterIndex: charIndex,
      gestureType: gesture
    };

    this.state.bidHistory.unshift(bidRecord);
    this.state.activeHandRaiseEvent = {
      franchiseId,
      characterIndex: charIndex,
      gestureType: gesture,
      amountCrores: targetAmount,
      timestamp: Date.now()
    };

    this.addCommentary(`₹${targetAmount.toFixed(2)} Cr bid by ${franchiseId}`, 'BID');
    this.onEventCallback('BID_ACCEPTED', bidRecord);
    this.broadcast();

    setTimeout(() => {
      if (this.state.activeHandRaiseEvent?.timestamp === bidRecord.timestamp) {
        this.state.activeHandRaiseEvent = null;
        this.broadcast();
      }
    }, 2800);

    return { success: true };
  }

  private startTimerLoop(): void {
    if (this.timerInterval) clearInterval(this.timerInterval);

    this.timerInterval = setInterval(() => {
      if (this.state.isPaused) return;

      if (this.state.status === 'BIDDING' || this.state.status === 'FINAL_CALL') {
        this.state.timerSeconds -= 1;

        if (this.state.timerSeconds <= 0) {
          this.handleTimerTimeout();
        } else {
          this.broadcast();
        }
      }
    }, 1000);
  }

  private handleTimerTimeout(): void {
    if (this.state.currentHighestBidder) {
      if (this.state.finalCallStage === 0) {
        this.state.status = 'FINAL_CALL';
        this.state.finalCallStage = 1;
        this.state.timerSeconds = this.state.config.finalCallTimerSeconds;
        this.addCommentary(
          `Going once at ₹${this.state.currentBidAmountCrores.toFixed(2)} Cr to ${this.state.currentHighestBidder}`,
          'AUCTIONEER'
        );
        this.broadcast();
      } else if (this.state.finalCallStage === 1) {
        this.state.finalCallStage = 2;
        this.state.timerSeconds = Math.max(3, this.state.config.finalCallTimerSeconds - 2);
        this.addCommentary(
          `Going twice at ₹${this.state.currentBidAmountCrores.toFixed(2)} Cr to ${this.state.currentHighestBidder}`,
          'AUCTIONEER'
        );
        this.broadcast();
      } else {
        this.sellCurrentPlayer();
      }
    } else {
      this.unsellCurrentPlayer();
    }
  }

  private sellCurrentPlayer(): void {
    if (this.timerInterval) clearInterval(this.timerInterval);
    const player = this.state.currentPlayer!;
    const winningFranchise = this.state.currentHighestBidder!;
    const finalAmount = this.state.currentBidAmountCrores;

    this.state.status = 'SOLD';
    const team = this.state.teams[winningFranchise];
    team.remainingPurseCrores = Number((team.remainingPurseCrores - finalAmount).toFixed(2));
    team.spentPurseCrores = Number((team.spentPurseCrores + finalAmount).toFixed(2));
    team.players.push(player);
    if (!team.purchasePrices) team.purchasePrices = {};
    team.purchasePrices[player.id] = finalAmount;
    team.totalSquadCount += 1;
    if (player.isOverseas) {
      team.overseasCount += 1;
    }

    this.state.soldPlayers.push({
      player,
      franchiseId: winningFranchise,
      amountCrores: finalAmount,
      timestamp: Date.now()
    });

    this.addCommentary(
      `SOLD: ${player.name} to ${winningFranchise} for ₹${finalAmount.toFixed(2)} Cr`,
      'SOLD'
    );

    this.onEventCallback('PLAYER_SOLD', {
      player,
      franchiseId: winningFranchise,
      amountCrores: finalAmount
    });
    this.broadcast();

    setTimeout(() => {
      this.state.currentPlayerIndex += 1;
      this.presentNextPlayer();
    }, 3800);
  }

  private unsellCurrentPlayer(): void {
    if (this.timerInterval) clearInterval(this.timerInterval);
    const player = this.state.currentPlayer!;
    this.state.status = 'UNSOLD';
    this.state.unsoldPlayers.push(player);

    this.addCommentary(`UNSOLD: ${player.name} (Base ₹${player.basePriceCrores.toFixed(2)} Cr)`, 'UNSOLD');
    this.onEventCallback('PLAYER_UNSOLD', { player });
    this.broadcast();

    setTimeout(() => {
      this.state.currentPlayerIndex += 1;
      this.presentNextPlayer();
    }, 2800);
  }

  public restoreFromSavedState(saved: Partial<AuctionRoomState>): void {
    if (this.timerInterval) clearInterval(this.timerInterval);
    if (saved.teams) this.state.teams = saved.teams;
    if (saved.soldPlayers) this.state.soldPlayers = saved.soldPlayers;
    if (saved.unsoldPlayers) this.state.unsoldPlayers = saved.unsoldPlayers;
    if (typeof saved.currentPlayerIndex === 'number') {
      this.state.currentPlayerIndex = saved.currentPlayerIndex;
      this.state.currentPlayer = this.state.playerPool[saved.currentPlayerIndex] || null;
    }
    if (saved.config) this.state.config = saved.config;
    if (typeof saved.currentBidAmountCrores === 'number') this.state.currentBidAmountCrores = saved.currentBidAmountCrores;
    this.state.currentHighestBidder = saved.currentHighestBidder ?? null;
    if (saved.bidHistory) this.state.bidHistory = saved.bidHistory;
    this.state.status = saved.status && saved.status !== 'SOLD' && saved.status !== 'UNSOLD' ? saved.status : 'WAITING';
    this.state.isPaused = false;
    this.addCommentary('Auction session restored from saved checkpoint.', 'INFO');
    if (this.state.status === 'BIDDING' || this.state.status === 'FINAL_CALL') {
      this.startTimerLoop();
    }
    this.broadcast();
  }

  public resetAuction(customConfig?: Partial<AuctionConfig>): void {
    if (this.timerInterval) clearInterval(this.timerInterval);
    if (customConfig) {
      this.state.config = { ...this.state.config, ...customConfig };
    }
    this.state.teams = this.createInitialTeams(this.state.config);
    this.state.currentPlayerIndex = 0;
    this.state.currentPlayer = this.state.playerPool[0] || null;
    this.state.currentBidAmountCrores = this.state.currentPlayer?.basePriceCrores ?? 2.0;
    this.state.currentHighestBidder = null;
    this.state.bidHistory = [];
    this.state.soldPlayers = [];
    this.state.unsoldPlayers = [];
    this.state.finalCallStage = 0;
    this.state.status = 'WAITING';
    this.state.timerSeconds = this.state.config.bidTimerSeconds;
    this.state.maxTimerSeconds = this.state.config.bidTimerSeconds;
    this.state.isPaused = false;
    this.state.activeHandRaiseEvent = null;
    this.addCommentary('New auction initialized.', 'INFO');
    this.broadcast();
  }

  public changeLayout(newLayout: ArenaLayoutType): void {
    this.state.currentLayout = newLayout;
    this.broadcast();
  }

  public togglePause(): void {
    this.state.isPaused = !this.state.isPaused;
    this.addCommentary(this.state.isPaused ? 'Auction PAUSED.' : 'Auction RESUMED.', 'INFO');
    this.broadcast();
  }

  public registerParticipant(userId: string, userName: string): void {
    // First real player to join an admin-seeded room becomes the live Host
    if (this.state.hostUserId === 'host_admin') {
      this.state.hostUserId = userId;
    }
    const existing = this.state.participants.find((p) => p.userId === userId);
    if (existing) {
      existing.connected = true;
      if (userName) existing.userName = userName;
      existing.isHost = this.state.hostUserId === userId;
    } else {
      const p: RoomParticipant = {
        userId,
        userName: userName || 'Player',
        franchiseId: null,
        isHost: this.state.hostUserId === userId,
        connected: true,
        joinedAt: Date.now(),
      };
      this.state.participants.push(p);
    }
    this.broadcast();
  }

  public setParticipantConnected(userId: string, connected: boolean): void {
    const existing = this.state.participants.find((p) => p.userId === userId);
    if (existing) {
      existing.connected = connected;
      this.broadcast();
    }
  }

  public assignUserToFranchise(
    franchiseId: FranchiseId,
    userId: string,
    userName: string
  ): { success: boolean; error?: string } {
    this.registerParticipant(userId, userName);
    const participant = this.state.participants.find((p) => p.userId === userId);

    // STRICT RULE: Teams are LOCKED once the auction starts!
    if (this.state.status !== 'WAITING') {
      // Allow reconnecting player to keep their already locked franchise
      if (participant && participant.franchiseId === franchiseId) {
        return { success: true };
      }
      return { success: false, error: 'Teams are locked once the auction has started.' };
    }

    const targetTeam = this.state.teams[franchiseId];
    if (!targetTeam) {
      return { success: false, error: 'Invalid franchise.' };
    }
    if (!targetTeam.isAI && targetTeam.assignedUserId && targetTeam.assignedUserId !== userId) {
      return { success: false, error: `${franchiseId} is already claimed by ${targetTeam.assignedUserName}.` };
    }

    // Release any previously selected franchise by this user (while still in WAITING lobby)
    FRANCHISE_IDS.forEach((id) => {
      const t = this.state.teams[id];
      if (!t.isAI && t.assignedUserId === userId && id !== franchiseId) {
        t.isAI = true;
        t.assignedUserId = undefined;
        t.assignedUserName = undefined;
      }
    });

    targetTeam.isAI = false;
    targetTeam.assignedUserId = userId;
    targetTeam.assignedUserName = userName || 'Manager';
    if (participant) {
      participant.franchiseId = franchiseId;
    }
    this.broadcast();
    return { success: true };
  }

  private addCommentary(text: string, type: 'AUCTIONEER' | 'BID' | 'SOLD' | 'UNSOLD' | 'INFO'): void {
    this.state.commentaryLog.unshift({
      id: uuidv4(),
      text,
      timestamp: Date.now(),
      type
    });
    if (this.state.commentaryLog.length > 80) {
      this.state.commentaryLog.pop();
    }
  }

  private broadcast(): void {
    this.onStateChangeCallback(this.state);
  }

  public destroy(): void {
    if (this.timerInterval) clearInterval(this.timerInterval);
  }
}
