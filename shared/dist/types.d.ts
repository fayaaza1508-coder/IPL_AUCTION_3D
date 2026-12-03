export type FranchiseId = 'CSK' | 'MI' | 'RCB' | 'KKR' | 'SRH' | 'RR' | 'DC' | 'PBKS' | 'GT' | 'LSG';
export type PlayerRole = 'Batter' | 'Top-order Batter' | 'Middle-order Batter' | 'Finisher' | 'Wicketkeeper Batter' | 'All-Rounder' | 'Fast Bowler' | 'Spin Bowler';
export type AuctionMode = 'MEGA_AUCTION' | 'MINI_AUCTION' | 'CLASSIC' | 'LEGENDS' | 'HISTORICAL_2022' | 'CUSTOM';
export type ArenaLayoutType = 'REFERENCE_343' | 'SEMICIRCLE' | 'CIRCULAR' | 'STAGGERED' | 'TWO_ROW' | 'HYBRID_CINEMATIC' | 'CUSTOM_RANDOM';
export type AuctionStatus = 'CREATED' | 'CONFIGURING' | 'WAITING' | 'RETENTION' | 'READY' | 'STARTING' | 'PLAYER_PRESENTATION' | 'BIDDING' | 'FINAL_CALL' | 'SOLD' | 'UNSOLD' | 'RTM' | 'NEXT_PLAYER' | 'PAUSED' | 'COMPLETED';
export type AIDifficulty = 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT' | 'ELITE';
export type AIStrategy = 'AGGRESSIVE' | 'CONSERVATIVE' | 'BALANCED' | 'VALUE_FOCUSED' | 'STAR_HUNTER' | 'BOWLER_CENTRIC' | 'YOUTH_DEVELOPMENT';
export interface AuctionConfig {
    initialPurseCrores: number;
    minSquadSize: number;
    maxSquadSize: number;
    maxOverseasPlayers: number;
    bidTimerSeconds: number;
    finalCallTimerSeconds: number;
}
export interface FranchiseInfo {
    id: FranchiseId;
    name: string;
    shortName: string;
    abbreviation: FranchiseId;
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    textColor: string;
    trophies: number;
    homeVenue: string;
    logo: string;
    description: string;
    defaultPurseCrores: number;
}
export interface PlayerStats {
    matches: number;
    innings?: number;
    runs?: number;
    highestScore?: string;
    battingAverage?: number;
    strikeRate?: number;
    hundreds?: number;
    fifties?: number;
    wickets?: number;
    economy?: number;
    bowlingAverage?: number;
    bestBowling?: string;
    catches?: number;
    stumpings?: number;
}
export interface PlayerRecord {
    id: string;
    name: string;
    knownAliases?: string[];
    nationality: string;
    isOverseas: boolean;
    role: PlayerRole;
    battingStyle: 'Right Hand' | 'Left Hand';
    bowlingStyle?: string;
    basePriceCrores: number;
    rating: number;
    tier: 'Marquee' | 'Set 1 Capped' | 'Set 2 Capped' | 'Set 3 Capped' | 'Uncapped' | 'Legend';
    portraitUrl: string;
    iplDebutYear?: number;
    iplSeasonsCount: number;
    stats: PlayerStats;
    previousFranchise?: FranchiseId;
    rtmEligibleFor?: FranchiseId;
    verifiedSource: string;
    verificationStatus: 'VERIFIED' | 'COMMUNITY_VERIFIED';
}
export interface ChairSeat3D {
    position: [number, number, number];
    rotationY: number;
}
export interface TablePosition3D {
    franchiseId: FranchiseId;
    position: [number, number, number];
    rotation: [number, number, number];
    chairPositions: [number, number, number][];
    chairSeats?: ChairSeat3D[];
}
export interface BidRecord {
    id: string;
    playerId: string;
    franchiseId: FranchiseId;
    amountCrores: number;
    timestamp: number;
    bidderCharacterIndex: number;
    gestureType: 'hand_raise' | 'paddle_raise' | 'confident_nod' | 'aggressive_point';
}
export interface TeamSquadState {
    franchiseId: FranchiseId;
    initialPurseCrores: number;
    remainingPurseCrores: number;
    spentPurseCrores: number;
    players: PlayerRecord[];
    purchasePrices?: Record<string, number>;
    overseasCount: number;
    totalSquadCount: number;
    rtmCardsRemaining: number;
    isAI: boolean;
    aiDifficulty?: AIDifficulty;
    aiStrategy?: AIStrategy;
    assignedUserId?: string;
    assignedUserName?: string;
}
export interface RoomParticipant {
    userId: string;
    userName: string;
    franchiseId: FranchiseId | null;
    isHost: boolean;
    connected: boolean;
    joinedAt: number;
}
export interface AuctionRoomState {
    roomId: string;
    roomName: string;
    hostUserId: string;
    participants: RoomParticipant[];
    mode: AuctionMode;
    status: AuctionStatus;
    config: AuctionConfig;
    currentLayout: ArenaLayoutType;
    currentPlayerIndex: number;
    playerPool: PlayerRecord[];
    currentPlayer: PlayerRecord | null;
    currentBidAmountCrores: number;
    currentHighestBidder: FranchiseId | null;
    bidHistory: BidRecord[];
    timerSeconds: number;
    maxTimerSeconds: number;
    finalCallStage: 0 | 1 | 2 | 3;
    teams: Record<FranchiseId, TeamSquadState>;
    soldPlayers: {
        player: PlayerRecord;
        franchiseId: FranchiseId;
        amountCrores: number;
        timestamp?: number;
    }[];
    unsoldPlayers: PlayerRecord[];
    isPaused: boolean;
    activeHandRaiseEvent: {
        franchiseId: FranchiseId;
        characterIndex: number;
        gestureType: string;
        amountCrores: number;
        timestamp: number;
    } | null;
    commentaryLog: {
        id: string;
        text: string;
        timestamp: number;
        type: 'AUCTIONEER' | 'BID' | 'SOLD' | 'UNSOLD' | 'INFO';
    }[];
}
export interface ClientBidPayload {
    roomId: string;
    franchiseId: FranchiseId;
    amountCrores: number;
}
