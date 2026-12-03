"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const AuctionEngine_1 = require("./AuctionEngine");
const shared_1 = require("@auction/shared");
(0, vitest_1.describe)('AuctionEngine & Reference 3-4-3 Layout Verification', () => {
    let engine;
    let stateHistory = [];
    let eventHistory = [];
    (0, vitest_1.beforeEach)(() => {
        stateHistory = [];
        eventHistory = [];
        engine = new AuctionEngine_1.AuctionEngine('test_room', 'Test Arena', 'host_1', 'MEGA_AUCTION', 'REFERENCE_343', (s) => stateHistory.push(s), (e, d) => eventHistory.push({ event: e, data: d }));
    });
    (0, vitest_1.it)('generates 10 non-overlapping franchise tables in 3-4-3 layout with 6 managers each (60 total)', () => {
        const tables = (0, shared_1.generateArenaTableLayout)('REFERENCE_343');
        (0, vitest_1.expect)(tables.length).toBe(10);
        let totalManagers = 0;
        for (let i = 0; i < tables.length; i++) {
            totalManagers += tables[i].chairPositions.length;
            for (let j = i + 1; j < tables.length; j++) {
                const dx = tables[i].position[0] - tables[j].position[0];
                const dz = tables[i].position[2] - tables[j].position[2];
                const dist = Math.hypot(dx, dz);
                (0, vitest_1.expect)(dist).toBeGreaterThan(4.5); // Guaranteed minimum separation
            }
        }
        (0, vitest_1.expect)(totalManagers).toBe(60);
    });
    (0, vitest_1.it)('contains 500+ verified players with zero unsplash stadium URLs', () => {
        (0, vitest_1.expect)(shared_1.ALL_VERIFIED_PLAYERS.length).toBeGreaterThanOrEqual(500);
        for (const p of shared_1.ALL_VERIFIED_PLAYERS) {
            (0, vitest_1.expect)(p.portraitUrl.includes('unsplash.com')).toBe(false);
        }
    });
    (0, vitest_1.it)('initializes with 10 franchises, full purse caps, and first player ready', () => {
        (0, vitest_1.expect)(engine.state.status).toBe('WAITING');
        (0, vitest_1.expect)(engine.state.currentPlayer).not.toBeNull();
        (0, vitest_1.expect)(Object.keys(engine.state.teams).length).toBe(10);
        shared_1.FRANCHISE_IDS.forEach((id) => {
            (0, vitest_1.expect)(engine.state.teams[id].remainingPurseCrores).toBe(120.0);
            (0, vitest_1.expect)(engine.state.teams[id].totalSquadCount).toBe(0);
        });
    });
    (0, vitest_1.it)('supports custom purse & squad limit configuration', () => {
        engine.updateConfig({ initialPurseCrores: 200, maxSquadSize: 30 });
        (0, vitest_1.expect)(engine.state.config.initialPurseCrores).toBe(200);
        (0, vitest_1.expect)(engine.state.config.maxSquadSize).toBe(30);
        (0, vitest_1.expect)(engine.state.teams.CSK.remainingPurseCrores).toBe(200);
    });
    (0, vitest_1.it)('validates bids, prevents self-bidding, tracks highest bidder, and triggers character index 0..5', () => {
        engine.startAuction();
        (0, vitest_1.expect)(engine.state.status).toBe('BIDDING');
        const bid1 = engine.placeBid('CSK');
        (0, vitest_1.expect)(bid1.success).toBe(true);
        (0, vitest_1.expect)(engine.state.currentHighestBidder).toBe('CSK');
        (0, vitest_1.expect)(engine.state.activeHandRaiseEvent).not.toBeNull();
        (0, vitest_1.expect)(engine.state.activeHandRaiseEvent?.franchiseId).toBe('CSK');
        (0, vitest_1.expect)(engine.state.activeHandRaiseEvent.characterIndex).toBeGreaterThanOrEqual(0);
        (0, vitest_1.expect)(engine.state.activeHandRaiseEvent.characterIndex).toBeLessThan(6);
        const bid2 = engine.placeBid('CSK');
        (0, vitest_1.expect)(bid2.success).toBe(false);
        const bid3 = engine.placeBid('MI');
        (0, vitest_1.expect)(bid3.success).toBe(true);
        (0, vitest_1.expect)(engine.state.currentHighestBidder).toBe('MI');
        (0, vitest_1.expect)(engine.state.currentBidAmountCrores).toBeGreaterThan(engine.state.currentPlayer.basePriceCrores);
    });
    (0, vitest_1.it)('locks franchises once auction starts and prevents bidding on another player team', () => {
        const pick1 = engine.assignUserToFranchise('CSK', 'u1', 'Karthik');
        const pick2 = engine.assignUserToFranchise('MI', 'u2', 'Arjun');
        (0, vitest_1.expect)(pick1.success).toBe(true);
        (0, vitest_1.expect)(pick2.success).toBe(true);
        // Non-host cannot start auction
        const nonHostStart = engine.startAuction('u2');
        (0, vitest_1.expect)(nonHostStart.success).toBe(false);
        // Host starts auction
        const startRes = engine.startAuction('host_1');
        (0, vitest_1.expect)(startRes.success).toBe(true);
        // Attempting to switch franchise after start must fail
        const switchAttempt = engine.assignUserToFranchise('RCB', 'u1', 'Karthik');
        (0, vitest_1.expect)(switchAttempt.success).toBe(false);
        (0, vitest_1.expect)(switchAttempt.error).toContain('locked');
        // User u1 cannot place a bid on MI (claimed by u2)
        const hijackBid = engine.placeBid('MI', undefined, 'u1');
        (0, vitest_1.expect)(hijackBid.success).toBe(false);
        (0, vitest_1.expect)(hijackBid.error).toContain('controlled by another player');
        // User u1 CAN bid on their locked franchise CSK
        const validBid = engine.placeBid('CSK', undefined, 'u1');
        (0, vitest_1.expect)(validBid.success).toBe(true);
    });
    (0, vitest_1.it)('restores saved auction state accurately without losing squads or purses', () => {
        engine.startAuction();
        engine.placeBid('RCB');
        const snapshot = {
            currentPlayerIndex: 5,
            currentBidAmountCrores: 14.5,
            currentHighestBidder: 'RCB',
            teams: {
                ...engine.state.teams,
                RCB: {
                    ...engine.state.teams.RCB,
                    remainingPurseCrores: 92.5,
                    spentPurseCrores: 27.5,
                    totalSquadCount: 3,
                },
            },
        };
        engine.restoreFromSavedState(snapshot);
        (0, vitest_1.expect)(engine.state.currentPlayerIndex).toBe(5);
        (0, vitest_1.expect)(engine.state.teams.RCB.remainingPurseCrores).toBe(92.5);
        (0, vitest_1.expect)(engine.state.teams.RCB.totalSquadCount).toBe(3);
        (0, vitest_1.expect)(engine.state.currentPlayer?.id).toBe(engine.state.playerPool[5].id);
    });
});
