import { describe, it, expect, beforeEach } from 'vitest';
import { AuctionEngine } from './AuctionEngine';
import { FRANCHISE_IDS, generateArenaTableLayout, ALL_VERIFIED_PLAYERS } from '@auction/shared';

describe('AuctionEngine & Reference 3-4-3 Layout Verification', () => {
  let engine: AuctionEngine;
  let stateHistory: any[] = [];
  let eventHistory: any[] = [];

  beforeEach(() => {
    stateHistory = [];
    eventHistory = [];
    engine = new AuctionEngine(
      'test_room',
      'Test Arena',
      'host_1',
      'MEGA_AUCTION',
      'REFERENCE_343',
      (s) => stateHistory.push(s),
      (e, d) => eventHistory.push({ event: e, data: d })
    );
  });

  it('generates 10 non-overlapping franchise tables in 3-4-3 layout with 6 managers each (60 total)', () => {
    const tables = generateArenaTableLayout('REFERENCE_343');
    expect(tables.length).toBe(10);

    let totalManagers = 0;
    for (let i = 0; i < tables.length; i++) {
      totalManagers += tables[i].chairPositions.length;
      for (let j = i + 1; j < tables.length; j++) {
        const dx = tables[i].position[0] - tables[j].position[0];
        const dz = tables[i].position[2] - tables[j].position[2];
        const dist = Math.hypot(dx, dz);
        expect(dist).toBeGreaterThan(4.5); // Guaranteed minimum separation
      }
    }
    expect(totalManagers).toBe(60);
  });

  it('contains 500+ verified players with zero unsplash stadium URLs', () => {
    expect(ALL_VERIFIED_PLAYERS.length).toBeGreaterThanOrEqual(500);
    for (const p of ALL_VERIFIED_PLAYERS) {
      expect(p.portraitUrl.includes('unsplash.com')).toBe(false);
    }
  });

  it('initializes with 10 franchises, full purse caps, and first player ready', () => {
    expect(engine.state.status).toBe('WAITING');
    expect(engine.state.currentPlayer).not.toBeNull();
    expect(Object.keys(engine.state.teams).length).toBe(10);
    FRANCHISE_IDS.forEach((id) => {
      expect(engine.state.teams[id].remainingPurseCrores).toBe(120.0);
      expect(engine.state.teams[id].totalSquadCount).toBe(0);
    });
  });

  it('supports custom purse & squad limit configuration', () => {
    engine.updateConfig({ initialPurseCrores: 200, maxSquadSize: 30 });
    expect(engine.state.config.initialPurseCrores).toBe(200);
    expect(engine.state.config.maxSquadSize).toBe(30);
    expect(engine.state.teams.CSK.remainingPurseCrores).toBe(200);
  });

  it('validates bids, prevents self-bidding, tracks highest bidder, and triggers character index 0..5', () => {
    engine.startAuction();
    expect(engine.state.status).toBe('BIDDING');

    const bid1 = engine.placeBid('CSK');
    expect(bid1.success).toBe(true);
    expect(engine.state.currentHighestBidder).toBe('CSK');
    expect(engine.state.activeHandRaiseEvent).not.toBeNull();
    expect(engine.state.activeHandRaiseEvent?.franchiseId).toBe('CSK');
    expect(engine.state.activeHandRaiseEvent!.characterIndex).toBeGreaterThanOrEqual(0);
    expect(engine.state.activeHandRaiseEvent!.characterIndex).toBeLessThan(6);

    const bid2 = engine.placeBid('CSK');
    expect(bid2.success).toBe(false);

    const bid3 = engine.placeBid('MI');
    expect(bid3.success).toBe(true);
    expect(engine.state.currentHighestBidder).toBe('MI');
    expect(engine.state.currentBidAmountCrores).toBeGreaterThan(engine.state.currentPlayer!.basePriceCrores);
  });

  it('locks franchises once auction starts and prevents bidding on another player team', () => {
    const pick1 = engine.assignUserToFranchise('CSK', 'u1', 'Karthik');
    const pick2 = engine.assignUserToFranchise('MI', 'u2', 'Arjun');
    expect(pick1.success).toBe(true);
    expect(pick2.success).toBe(true);

    // Non-host cannot start auction
    const nonHostStart = engine.startAuction('u2');
    expect(nonHostStart.success).toBe(false);

    // Host starts auction
    const startRes = engine.startAuction('host_1');
    expect(startRes.success).toBe(true);

    // Attempting to switch franchise after start must fail
    const switchAttempt = engine.assignUserToFranchise('RCB', 'u1', 'Karthik');
    expect(switchAttempt.success).toBe(false);
    expect(switchAttempt.error).toContain('locked');

    // User u1 cannot place a bid on MI (claimed by u2)
    const hijackBid = engine.placeBid('MI', undefined, 'u1');
    expect(hijackBid.success).toBe(false);
    expect(hijackBid.error).toContain('controlled by another player');

    // User u1 CAN bid on their locked franchise CSK
    const validBid = engine.placeBid('CSK', undefined, 'u1');
    expect(validBid.success).toBe(true);
  });

  it('restores saved auction state accurately without losing squads or purses', () => {
    engine.startAuction();
    engine.placeBid('RCB');
    const snapshot = {
      currentPlayerIndex: 5,
      currentBidAmountCrores: 14.5,
      currentHighestBidder: 'RCB' as const,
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
    expect(engine.state.currentPlayerIndex).toBe(5);
    expect(engine.state.teams.RCB.remainingPurseCrores).toBe(92.5);
    expect(engine.state.teams.RCB.totalSquadCount).toBe(3);
    expect(engine.state.currentPlayer?.id).toBe(engine.state.playerPool[5].id);
  });
});
