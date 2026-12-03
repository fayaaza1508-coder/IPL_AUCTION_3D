import { FranchiseId, FranchiseInfo, ArenaLayoutType, TablePosition3D } from './types';
export declare const FRANCHISES: Record<FranchiseId, FranchiseInfo>;
export declare const FRANCHISE_IDS: FranchiseId[];
export declare const AUCTION_RULES: {
    MIN_SQUAD_SIZE: number;
    MAX_SQUAD_SIZE: number;
    MAX_OVERSEAS_PLAYERS: number;
    TOTAL_PURSE_CRORES: number;
    DEFAULT_BID_TIMER_SECONDS: number;
    FINAL_CALL_TIMER_SECONDS: number;
};
export declare function getCountryFlagEmoji(nationality: string): string;
export declare function getMinimumBidIncrement(currentBidCrores: number): number;
export declare function generateArenaTableLayout(_layout?: ArenaLayoutType): TablePosition3D[];
