"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BotStrategyEngine = void 0;
const shared_1 = require("@auction/shared");
class BotStrategyEngine {
    engine;
    interval = null;
    isProcessing = false;
    constructor(engine) {
        this.engine = engine;
    }
    startBotLoop() {
        if (this.interval)
            clearInterval(this.interval);
        // Bot decision cycle runs smoothly every 1.6 seconds
        this.interval = setInterval(() => {
            this.evaluateBots();
        }, 1600);
    }
    stopBotLoop() {
        if (this.interval)
            clearInterval(this.interval);
    }
    evaluateBots() {
        if (this.isProcessing)
            return;
        const state = this.engine.state;
        if (state.isPaused || (state.status !== 'BIDDING' && state.status !== 'FINAL_CALL')) {
            return;
        }
        const player = state.currentPlayer;
        if (!player)
            return;
        const { maxSquadSize, maxOverseasPlayers, minSquadSize } = state.config;
        this.isProcessing = true;
        try {
            const interestedFranchises = [];
            shared_1.FRANCHISE_IDS.forEach((id) => {
                const team = state.teams[id];
                if (!team.isAI || state.currentHighestBidder === id)
                    return;
                // Enforce room-configured squad & overseas restrictions
                if (team.totalSquadCount >= maxSquadSize)
                    return;
                if (player.isOverseas && team.overseasCount >= maxOverseasPlayers)
                    return;
                const maxValuation = this.calculateValuation(team, player);
                const minInc = (0, shared_1.getMinimumBidIncrement)(state.currentBidAmountCrores);
                const nextMinBid = state.currentHighestBidder === null
                    ? player.basePriceCrores
                    : Number((state.currentBidAmountCrores + minInc).toFixed(2));
                // Enforce purse reserve for remaining mandatory slots
                const minSlotsToFill = Math.max(0, minSquadSize - (team.totalSquadCount + 1));
                const reserveNeeded = minSlotsToFill * 0.20;
                if (maxValuation >= nextMinBid && team.remainingPurseCrores - nextMinBid >= reserveNeeded) {
                    const eagerness = (maxValuation - nextMinBid) * (0.75 + Math.random() * 0.5);
                    interestedFranchises.push({ franchiseId: id, eagerness });
                }
            });
            if (interestedFranchises.length > 0) {
                interestedFranchises.sort((a, b) => b.eagerness - a.eagerness);
                const selected = interestedFranchises[0];
                const delay = 550 + Math.random() * 1100;
                setTimeout(() => {
                    if (!this.engine.state.isPaused &&
                        (this.engine.state.status === 'BIDDING' || this.engine.state.status === 'FINAL_CALL') &&
                        this.engine.state.currentPlayer?.id === player.id) {
                        this.engine.placeBid(selected.franchiseId);
                    }
                    this.isProcessing = false;
                }, delay);
                return;
            }
        }
        catch (e) {
            console.error('Error in bot evaluation:', e);
        }
        this.isProcessing = false;
    }
    calculateValuation(team, player) {
        const purseScale = team.initialPurseCrores / 120.0;
        let base = player.basePriceCrores * (player.rating / 74) * purseScale;
        if (player.tier === 'Marquee') {
            base *= 2.4;
        }
        else if (player.tier === 'Legend') {
            base *= 2.5;
        }
        else if (player.tier === 'Set 1 Capped') {
            base *= 1.65;
        }
        else if (player.tier === 'Set 2 Capped') {
            base *= 1.25;
        }
        // Role-need multiplier
        const roleCount = team.players.filter((p) => p.role === player.role).length;
        if (roleCount === 0) {
            base *= 1.45;
        }
        else if (roleCount >= 4) {
            base *= 0.55;
        }
        // Wicketkeeper priority
        const hasKeeper = team.players.some((p) => p.role.includes('Wicketkeeper'));
        if (!hasKeeper && player.role.includes('Wicketkeeper')) {
            base *= 1.65;
        }
        // Pace / Spin balance
        const fastCount = team.players.filter((p) => p.role === 'Fast Bowler').length;
        const spinCount = team.players.filter((p) => p.role === 'Spin Bowler').length;
        if (player.role === 'Fast Bowler' && fastCount < 3)
            base *= 1.3;
        if (player.role === 'Spin Bowler' && spinCount < 2)
            base *= 1.3;
        // Strategy profile modifier
        switch (team.aiStrategy) {
            case 'AGGRESSIVE':
                base *= 1.25;
                break;
            case 'STAR_HUNTER':
                if (player.rating >= 92)
                    base *= 1.45;
                break;
            case 'VALUE_FOCUSED':
                base *= 0.85;
                break;
            case 'BOWLER_CENTRIC':
                if (player.role.includes('Bowler'))
                    base *= 1.35;
                break;
            default:
                break;
        }
        // Never exceed safe remaining purse
        const minSlotsToFill = Math.max(0, this.engine.state.config.minSquadSize - (team.totalSquadCount + 1));
        const reserveNeeded = minSlotsToFill * 0.20;
        const maxAffordable = Math.max(0, team.remainingPurseCrores - reserveNeeded);
        return Math.min(base, maxAffordable);
    }
}
exports.BotStrategyEngine = BotStrategyEngine;
