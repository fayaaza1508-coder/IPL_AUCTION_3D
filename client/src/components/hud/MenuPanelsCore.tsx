import React, { useState } from 'react';
import { useAuction } from '../../context/AuctionContext';
import {
  FRANCHISES,
  FRANCHISE_IDS,
  FranchiseId,
  PlayerRecord,
  getCountryFlagEmoji,
} from '@auction/shared';
import { PlayerPortrait } from '../common/PlayerPortrait';
import { AlertTriangle } from 'lucide-react';

function categorizeForSquad(player: PlayerRecord): 'BATTERS' | 'WICKETKEEPERS' | 'ALL-ROUNDERS' | 'FAST BOWLERS' | 'SPINNERS' {
  if (player.role.includes('Wicketkeeper')) return 'WICKETKEEPERS';
  if (player.role.includes('All-Rounder')) return 'ALL-ROUNDERS';
  if (player.role.includes('Fast')) return 'FAST BOWLERS';
  if (player.role.includes('Spin')) return 'SPINNERS';
  return 'BATTERS';
}

export const TeamPursePanel: React.FC = () => {
  const { state } = useAuction();
  const minSquad = state?.config?.minSquadSize ?? 18;
  const maxSquad = state?.config?.maxSquadSize ?? 25;
  const maxOverseas = state?.config?.maxOverseasPlayers ?? 8;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {FRANCHISE_IDS.map((id) => {
          const info = FRANCHISES[id];
          const team = state?.teams[id];
          const initial = team?.initialPurseCrores ?? info.defaultPurseCrores;
          const spent = team?.spentPurseCrores ?? 0;
          const remaining = team?.remainingPurseCrores ?? initial;
          const total = team?.totalSquadCount ?? 0;
          const overseas = team?.overseasCount ?? 0;
          const indian = total - overseas;
          const minNeeded = Math.max(0, minSquad - total);
          const pct = Math.min(100, (spent / initial) * 100);
          const isLeading = state?.currentHighestBidder === id;

          return (
            <div
              key={id}
              className={`bg-[#091124] border-2 rounded-2xl p-4 shadow-lg ${
                isLeading ? 'border-amber-400' : 'border-white/10'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <img src={info.logo} alt={id} className="w-10 h-10 rounded-full border border-white/20" />
                  <div>
                    <h3 className="text-base font-display font-extrabold text-white">{info.name}</h3>
                    <span className="text-xs font-bold text-gray-400">
                      {team?.isAI ? 'AI Managed' : `Player: ${team?.assignedUserName || 'Human'}`}
                      {isLeading ? ' • CURRENT HIGHEST BIDDER' : ''}
                    </span>
                  </div>
                </div>
                <span className="text-lg font-mono-num font-extrabold text-amber-400">
                  ₹{remaining.toFixed(2)} Cr
                </span>
              </div>

              <div className="w-full h-2.5 bg-black/50 rounded-full overflow-hidden mb-3">
                <div
                  className="h-full transition-all duration-300"
                  style={{ width: `${100 - pct}%`, backgroundColor: info.primaryColor }}
                />
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs font-bold">
                <div className="bg-white/5 p-2 rounded-xl">
                  <span className="text-gray-400 block text-[10px]">INITIAL PURSE</span>
                  <span className="text-white font-mono-num">₹{initial.toFixed(2)} Cr</span>
                </div>
                <div className="bg-white/5 p-2 rounded-xl">
                  <span className="text-gray-400 block text-[10px]">SPENT</span>
                  <span className="text-rose-400 font-mono-num">₹{spent.toFixed(2)} Cr</span>
                </div>
                <div className="bg-white/5 p-2 rounded-xl">
                  <span className="text-gray-400 block text-[10px]">BOUGHT / MAX</span>
                  <span className="text-sky-300 font-mono-num">{total} / {maxSquad}</span>
                </div>
                <div className="bg-white/5 p-2 rounded-xl">
                  <span className="text-gray-400 block text-[10px]">INDIAN</span>
                  <span className="text-emerald-300 font-mono-num">{indian}</span>
                </div>
                <div className="bg-white/5 p-2 rounded-xl">
                  <span className="text-gray-400 block text-[10px]">OVERSEAS</span>
                  <span className="text-purple-300 font-mono-num">{overseas} / {maxOverseas}</span>
                </div>
                <div className="bg-white/5 p-2 rounded-xl">
                  <span className="text-gray-400 block text-[10px]">NEEDED (MIN {minSquad})</span>
                  <span className="text-amber-300 font-mono-num">{minNeeded} left</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const TeamSquadsPanel: React.FC = () => {
  const { state, selectedFranchise } = useAuction();
  const [viewTeam, setViewTeam] = useState<FranchiseId | 'ALL'>(selectedFranchise);

  const minSquad = state?.config?.minSquadSize ?? 18;
  const maxSquad = state?.config?.maxSquadSize ?? 25;
  const maxOS = state?.config?.maxOverseasPlayers ?? 8;

  const orderedGroups: ('BATTERS' | 'WICKETKEEPERS' | 'ALL-ROUNDERS' | 'FAST BOWLERS' | 'SPINNERS')[] = [
    'BATTERS',
    'WICKETKEEPERS',
    'ALL-ROUNDERS',
    'FAST BOWLERS',
    'SPINNERS',
  ];

  return (
    <div className="space-y-4">
      {/* Team Selector Tabs + All Teams Summary View */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setViewTeam('ALL')}
          className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition ${
            viewTeam === 'ALL'
              ? 'bg-amber-400 text-black border-amber-200'
              : 'bg-white/5 text-white border-white/10 hover:bg-white/10'
          }`}
        >
          ALL 10 TEAMS OVERVIEW
        </button>

        {FRANCHISE_IDS.map((id) => {
          const f = FRANCHISES[id];
          const count = state?.teams[id]?.totalSquadCount ?? 0;
          return (
            <button
              key={id}
              onClick={() => setViewTeam(id)}
              className={`flex items-center space-x-2 px-3 py-2 rounded-xl text-xs font-extrabold border transition ${
                viewTeam === id
                  ? 'bg-cyan-400 text-black border-cyan-200'
                  : 'bg-white/5 text-white border-white/10 hover:bg-white/10'
              }`}
            >
              <img src={f.logo} alt={id} className="w-5 h-5 rounded-full" />
              <span>{id} ({count})</span>
            </button>
          );
        })}
      </div>

      {viewTeam === 'ALL' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FRANCHISE_IDS.map((id) => {
            const info = FRANCHISES[id];
            const team = state?.teams[id];
            const players = team?.players || [];
            const prices = team?.purchasePrices || {};
            const os = team?.overseasCount ?? 0;
            const remainingPurse = team?.remainingPurseCrores ?? info.defaultPurseCrores;
            const minNeeded = Math.max(0, minSquad - players.length);
            const slotsLeft = Math.max(0, maxSquad - players.length);

            return (
              <div key={id} className="bg-[#091124] border border-white/15 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <div className="flex items-center space-x-2.5">
                    <img src={info.logo} alt={id} className="w-9 h-9 rounded-full" />
                    <div>
                      <h4 className="font-display font-extrabold text-white text-sm">{info.name}</h4>
                      <p className="text-[11px] font-bold text-cyan-300">
                        {team?.isAI ? 'AI' : team?.assignedUserName || 'Player'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-mono-num font-extrabold text-amber-400 block">
                      ₹{remainingPurse.toFixed(2)} Cr Left
                    </span>
                    <span className="text-[10px] font-bold text-gray-300">
                      {players.length} Bought • Need {minNeeded} (Max {slotsLeft} left) • OS {os}/{maxOS}
                    </span>
                  </div>
                </div>

                {players.length === 0 ? (
                  <p className="text-xs font-bold text-gray-500">No players bought yet.</p>
                ) : (
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {players.map((p, idx) => (
                      <div key={p.id} className="flex items-center justify-between bg-white/5 px-2.5 py-1.5 rounded-lg text-xs font-bold">
                        <span className="text-white truncate">
                          {idx + 1}. {getCountryFlagEmoji(p.nationality)} {p.name}{' '}
                          <span className="text-cyan-300">({p.role})</span>
                        </span>
                        <span className="text-emerald-400 font-mono-num shrink-0 ml-2">
                          ₹{(prices[p.id] ?? p.basePriceCrores).toFixed(2)} Cr
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        (() => {
          const info = FRANCHISES[viewTeam];
          const team = state?.teams[viewTeam];
          const players = team?.players || [];
          const prices = team?.purchasePrices || {};
          const os = team?.overseasCount ?? 0;
          const remainingPurse = team?.remainingPurseCrores ?? info.defaultPurseCrores;
          const minNeeded = Math.max(0, minSquad - players.length);
          const slotsLeft = Math.max(0, maxSquad - players.length);

          return (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 bg-[#091124] p-4 rounded-2xl border border-white/15 items-center">
                <div className="col-span-2 sm:col-span-2 flex items-center space-x-3">
                  <img src={info.logo} alt={info.name} className="w-12 h-12 rounded-full" />
                  <div>
                    <h3 className="text-base sm:text-lg font-display font-extrabold text-white">{info.name}</h3>
                    <p className="text-xs font-bold text-cyan-300">
                      {team?.isAI ? 'AI Franchise' : `Controlled by ${team?.assignedUserName || 'You'}`}
                    </p>
                  </div>
                </div>
                <div className="bg-white/5 p-2.5 rounded-xl text-center">
                  <span className="text-[10px] font-bold text-gray-400 block">BUDGET LEFT</span>
                  <span className="text-sm font-mono-num font-extrabold text-amber-400">₹{remainingPurse.toFixed(2)} Cr</span>
                </div>
                <div className="bg-white/5 p-2.5 rounded-xl text-center">
                  <span className="text-[10px] font-bold text-gray-400 block">PLAYERS / NEEDED</span>
                  <span className="text-sm font-mono-num font-extrabold text-sky-300">
                    {players.length}/{maxSquad} (Need {minNeeded} • {slotsLeft} free)
                  </span>
                </div>
                <div className="bg-white/5 p-2.5 rounded-xl text-center">
                  <span className="text-[10px] font-bold text-gray-400 block">OVERSEAS / INDIAN</span>
                  <span className="text-sm font-mono-num font-extrabold text-purple-300">
                    {os}/{maxOS} OS • {players.length - os} IND
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                {orderedGroups.map((group) => {
                  const groupPlayers = players.filter((p) => categorizeForSquad(p) === group);
                  return (
                    <div key={group} className="bg-[#091124] border border-white/10 rounded-2xl p-4">
                      <h4 className="text-sm font-display font-extrabold text-amber-400 uppercase tracking-wider mb-3">
                        {group} ({groupPlayers.length})
                      </h4>
                      {groupPlayers.length === 0 ? (
                        <p className="text-xs font-bold text-gray-500">No players in this category yet.</p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {groupPlayers.map((p) => {
                            const paid = prices[p.id];
                            return (
                              <div key={p.id} className="flex items-center justify-between bg-white/5 p-3 rounded-xl border border-white/10">
                                <div className="flex items-center space-x-3 min-w-0">
                                  <PlayerPortrait player={p} size="sm" />
                                  <div className="min-w-0">
                                    <p className="text-sm font-extrabold text-white truncate">{p.name}</p>
                                    <p className="text-[11px] font-bold text-gray-300 truncate">
                                      {getCountryFlagEmoji(p.nationality)} {p.nationality} • {p.battingStyle}
                                      {p.bowlingStyle ? ` • ${p.bowlingStyle}` : ''}
                                    </p>
                                    <p className="text-[10px] font-bold text-sky-300">
                                      M: {p.stats.matches} • {p.stats.runs !== undefined ? `R: ${p.stats.runs}` : `W: ${p.stats.wickets ?? 'N/A'}`}
                                    </p>
                                  </div>
                                </div>
                                <span className="text-sm font-mono-num font-extrabold text-emerald-400 ml-2 shrink-0">
                                  {paid !== undefined ? `₹${paid.toFixed(2)} Cr` : `Base ₹${p.basePriceCrores.toFixed(2)}`}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          );
        })()
      )}
    </div>
  );
};

export const TeamNeedsPanel: React.FC = () => {
  const { state } = useAuction();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {FRANCHISE_IDS.map((id) => {
        const info = FRANCHISES[id];
        const team = state?.teams[id];
        const players = team?.players || [];
        const remaining = team?.remainingPurseCrores ?? 120;
        const maxSquad = state?.config?.maxSquadSize ?? 25;
        const maxOS = state?.config?.maxOverseasPlayers ?? 8;

        const batters = players.filter((p) => categorizeForSquad(p) === 'BATTERS').length;
        const wk = players.filter((p) => categorizeForSquad(p) === 'WICKETKEEPERS').length;
        const ar = players.filter((p) => categorizeForSquad(p) === 'ALL-ROUNDERS').length;
        const fast = players.filter((p) => categorizeForSquad(p) === 'FAST BOWLERS').length;
        const spin = players.filter((p) => categorizeForSquad(p) === 'SPINNERS').length;

        const alerts: string[] = [];
        if (remaining < 10 && players.length < 15) alerts.push('Low Purse for Remaining Slots');
        if ((team?.overseasCount ?? 0) >= maxOS - 1) alerts.push('Approaching Overseas Limit');
        if (wk === 0) alerts.push('Needs Wicketkeeper');
        if (fast < 3) alerts.push('Needs Fast Bowlers');
        if (spin < 2) alerts.push('Needs Spinners');

        return (
          <div key={id} className="bg-[#091124] border border-white/10 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <img src={info.logo} alt={id} className="w-8 h-8 rounded-full" />
                <span className="font-display font-extrabold text-white">{info.name}</span>
              </div>
              <span className="text-xs font-mono-num font-bold text-amber-400">
                {players.length}/{maxSquad} • ₹{remaining.toFixed(1)} Cr
              </span>
            </div>

            <div className="grid grid-cols-5 gap-1.5 text-center text-[11px] font-bold">
              <div className="bg-white/5 p-2 rounded-lg">
                <span className="text-gray-400 block">BAT</span>
                <span className={batters < 4 ? 'text-amber-400' : 'text-emerald-400'}>{batters}/6</span>
              </div>
              <div className="bg-white/5 p-2 rounded-lg">
                <span className="text-gray-400 block">WK</span>
                <span className={wk < 1 ? 'text-rose-400' : 'text-emerald-400'}>{wk}/2</span>
              </div>
              <div className="bg-white/5 p-2 rounded-lg">
                <span className="text-gray-400 block">AR</span>
                <span className={ar < 3 ? 'text-amber-400' : 'text-emerald-400'}>{ar}/4</span>
              </div>
              <div className="bg-white/5 p-2 rounded-lg">
                <span className="text-gray-400 block">PACE</span>
                <span className={fast < 3 ? 'text-rose-400' : 'text-emerald-400'}>{fast}/5</span>
              </div>
              <div className="bg-white/5 p-2 rounded-lg">
                <span className="text-gray-400 block">SPIN</span>
                <span className={spin < 2 ? 'text-amber-400' : 'text-emerald-400'}>{spin}/3</span>
              </div>
            </div>

            {alerts.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {alerts.map((al, i) => (
                  <span key={i} className="inline-flex items-center space-x-1 text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full">
                    <AlertTriangle className="w-3 h-3" />
                    <span>{al}</span>
                  </span>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
