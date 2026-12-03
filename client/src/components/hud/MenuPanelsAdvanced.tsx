import React, { useEffect, useState } from 'react';
import { useAuction } from '../../context/AuctionContext';
import {
  ALL_VERIFIED_PLAYERS,
  FRANCHISES,
  PlayerRecord,
  getCountryFlagEmoji,
} from '@auction/shared';
import { PlayerPortrait } from '../common/PlayerPortrait';
import {
  listSavedAuctions,
  renameSavedAuction,
  deleteSavedAuction,
  SavedAuctionSlot,
} from '../../storage/saveSystem';

export const PlayerStatsAndHistoryPanel: React.FC<{ mode: 'STATS' | 'HISTORY' }> = ({ mode }) => {
  const { state } = useAuction();
  const [selectedId, setSelectedId] = useState<string>(state?.currentPlayer?.id || ALL_VERIFIED_PLAYERS[0].id);

  const player = ALL_VERIFIED_PLAYERS.find((p) => p.id === selectedId) || state?.currentPlayer || ALL_VERIFIED_PLAYERS[0];
  const val = (v: unknown) => (v !== undefined && v !== null && v !== '' ? String(v) : 'Data unavailable');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <label className="text-xs font-bold text-gray-300">Inspect Player:</label>
        <select
          value={player.id}
          onChange={(e) => setSelectedId(e.target.value)}
          className="bg-[#091124] border border-white/20 rounded-xl px-3 py-2 text-sm font-bold text-white max-w-xs"
        >
          {state?.currentPlayer && (
            <option value={state.currentPlayer.id}>★ Current: {state.currentPlayer.name}</option>
          )}
          {ALL_VERIFIED_PLAYERS.slice(0, 120).map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.role})
            </option>
          ))}
        </select>
      </div>

      <div className="bg-[#091124] border border-sky-500/30 rounded-2xl p-5 space-y-5">
        <div className="flex flex-wrap items-center gap-4">
          <PlayerPortrait player={player} size="xl" />
          <div>
            <span className="text-xs font-extrabold text-amber-400 uppercase">{player.tier}</span>
            <h3 className="text-2xl font-display font-extrabold text-white">{player.name}</h3>
            <p className="text-sm font-bold text-sky-300">
              {getCountryFlagEmoji(player.nationality)} {player.nationality} • {player.role}
            </p>
            <p className="text-xs font-bold text-gray-300 mt-1">
              Batting: {player.battingStyle} • Bowling: {val(player.bowlingStyle)} • Base: ₹{player.basePriceCrores.toFixed(2)} Cr
            </p>
          </div>
        </div>

        {mode === 'STATS' ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm font-bold">
            <div className="bg-white/5 p-3 rounded-xl"><span className="text-[11px] text-gray-400 block">Matches</span>{val(player.stats.matches)}</div>
            <div className="bg-white/5 p-3 rounded-xl"><span className="text-[11px] text-gray-400 block">Runs</span>{val(player.stats.runs)}</div>
            <div className="bg-white/5 p-3 rounded-xl"><span className="text-[11px] text-gray-400 block">Highest Score</span>{val(player.stats.highestScore)}</div>
            <div className="bg-white/5 p-3 rounded-xl"><span className="text-[11px] text-gray-400 block">Batting Avg</span>{val(player.stats.battingAverage)}</div>
            <div className="bg-white/5 p-3 rounded-xl"><span className="text-[11px] text-gray-400 block">Strike Rate</span>{val(player.stats.strikeRate)}</div>
            <div className="bg-white/5 p-3 rounded-xl"><span className="text-[11px] text-gray-400 block">50s / 100s</span>{player.stats.fifties !== undefined ? `${player.stats.fifties} / ${player.stats.hundreds ?? 0}` : 'Data unavailable'}</div>
            <div className="bg-white/5 p-3 rounded-xl"><span className="text-[11px] text-gray-400 block">Wickets</span>{val(player.stats.wickets)}</div>
            <div className="bg-white/5 p-3 rounded-xl"><span className="text-[11px] text-gray-400 block">Economy</span>{val(player.stats.economy)}</div>
            <div className="bg-white/5 p-3 rounded-xl"><span className="text-[11px] text-gray-400 block">Best Bowling</span>{val(player.stats.bestBowling)}</div>
            <div className="bg-white/5 p-3 rounded-xl"><span className="text-[11px] text-gray-400 block">Catches</span>{val(player.stats.catches)}</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm font-bold">
            <div className="bg-white/5 p-3 rounded-xl"><span className="text-[11px] text-gray-400 block">Nationality</span>{getCountryFlagEmoji(player.nationality)} {player.nationality} ({player.isOverseas ? 'Overseas' : 'Indian'})</div>
            <div className="bg-white/5 p-3 rounded-xl"><span className="text-[11px] text-gray-400 block">IPL Debut Year</span>{val(player.iplDebutYear)}</div>
            <div className="bg-white/5 p-3 rounded-xl"><span className="text-[11px] text-gray-400 block">IPL Seasons</span>{val(player.iplSeasonsCount)}</div>
            <div className="bg-white/5 p-3 rounded-xl"><span className="text-[11px] text-gray-400 block">Last IPL Team</span>{player.previousFranchise ? FRANCHISES[player.previousFranchise].name : 'Uncapped / Free Agent'}</div>
            <div className="bg-white/5 p-3 rounded-xl sm:col-span-2"><span className="text-[11px] text-gray-400 block">Data Source</span>{player.verifiedSource} ({player.verificationStatus})</div>
          </div>
        )}
      </div>
    </div>
  );
};

export const SetsPoolsAndListsPanel: React.FC<{ mode: 'SETS' | 'SOLD_UNSOLD' | 'BID_LOG' }> = ({ mode }) => {
  const { state } = useAuction();
  const [selectedSet, setSelectedSet] = useState<string>('Marquee');
  const [listTab, setListTab] = useState<'SOLD' | 'UNSOLD' | 'REMAINING'>('SOLD');

  const pool = state?.playerPool || ALL_VERIFIED_PLAYERS;
  const soldIds = new Set((state?.soldPlayers || []).map((s) => s.player.id));
  const unsoldIds = new Set((state?.unsoldPlayers || []).map((u) => u.id));
  const remainingPlayers = pool.filter((p) => !soldIds.has(p.id) && !unsoldIds.has(p.id));

  if (mode === 'SETS') {
    const sets = ['Marquee', 'Set 1 Capped', 'Set 2 Capped', 'Set 3 Capped', 'Uncapped', 'Legend'];
    const filtered = pool.filter((p) => p.tier === selectedSet);

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {sets.map((s) => {
            const items = pool.filter((p) => p.tier === s);
            const soldC = items.filter((p) => soldIds.has(p.id)).length;
            const unsoldC = items.filter((p) => unsoldIds.has(p.id)).length;
            const remC = items.length - soldC - unsoldC;
            return (
              <button
                key={s}
                onClick={() => setSelectedSet(s)}
                className={`p-3 rounded-2xl border text-left transition ${
                  selectedSet === s ? 'bg-sky-500/25 border-sky-400' : 'bg-[#091124] border-white/10 hover:bg-white/5'
                }`}
              >
                <p className="text-sm font-display font-extrabold text-white">{s}</p>
                <p className="text-xs font-bold text-gray-300 mt-1">
                  Total: {items.length} • Sold: <span className="text-emerald-400">{soldC}</span> • Left: {remC}
                </p>
              </button>
            );
          })}
        </div>

        <div className="bg-[#091124] border border-white/10 rounded-2xl p-4 space-y-2 max-h-80 overflow-y-auto">
          <h4 className="text-xs font-extrabold text-amber-400 uppercase">{selectedSet} Players ({filtered.length})</h4>
          {filtered.slice(0, 60).map((p) => (
            <div key={p.id} className="flex items-center justify-between bg-white/5 px-3 py-2 rounded-xl text-xs font-bold">
              <span>{getCountryFlagEmoji(p.nationality)} {p.name} ({p.role})</span>
              <span className="text-amber-300 font-mono-num">Base ₹{p.basePriceCrores.toFixed(2)} Cr</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 'BID_LOG') {
    const bids = state?.bidHistory || [];
    const logs = state?.commentaryLog || [];
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#091124] border border-white/10 rounded-2xl p-4">
          <h4 className="text-sm font-display font-extrabold text-sky-300 mb-3">Current Player Bid History ({bids.length})</h4>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {bids.length === 0 ? (
              <p className="text-xs text-gray-400 font-bold">No bids placed yet for this player.</p>
            ) : (
              bids.map((b) => (
                <div key={b.id} className="flex items-center justify-between bg-white/5 p-2.5 rounded-xl text-xs font-bold">
                  <span className="text-white">{FRANCHISES[b.franchiseId].name}</span>
                  <span className="text-amber-400 font-mono-num">₹{b.amountCrores.toFixed(2)} Cr</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-[#091124] border border-white/10 rounded-2xl p-4">
          <h4 className="text-sm font-display font-extrabold text-amber-400 mb-3">Chronological Event Log</h4>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {logs.map((l) => (
              <div key={l.id} className="bg-white/5 p-2.5 rounded-xl text-xs font-bold text-gray-200">
                <span className="text-sky-400 mr-2">[{l.type}]</span>
                {l.text}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex space-x-2">
        <button onClick={() => setListTab('SOLD')} className={`px-4 py-2 rounded-xl text-xs font-extrabold ${listTab === 'SOLD' ? 'bg-emerald-500 text-black' : 'bg-white/5 text-white'}`}>
          Sold ({state?.soldPlayers.length ?? 0})
        </button>
        <button onClick={() => setListTab('UNSOLD')} className={`px-4 py-2 rounded-xl text-xs font-extrabold ${listTab === 'UNSOLD' ? 'bg-red-500 text-white' : 'bg-white/5 text-white'}`}>
          Unsold ({state?.unsoldPlayers.length ?? 0})
        </button>
        <button onClick={() => setListTab('REMAINING')} className={`px-4 py-2 rounded-xl text-xs font-extrabold ${listTab === 'REMAINING' ? 'bg-sky-500 text-black' : 'bg-white/5 text-white'}`}>
          Remaining ({remainingPlayers.length})
        </button>
      </div>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {listTab === 'SOLD' &&
          (state?.soldPlayers || []).map((s, idx) => (
            <div key={idx} className="flex items-center justify-between bg-[#091124] p-3 rounded-xl border border-white/10 text-xs font-bold">
              <div className="flex items-center space-x-3">
                <PlayerPortrait player={s.player} size="sm" />
                <div>
                  <p className="text-white text-sm">{s.player.name}</p>
                  <p className="text-gray-400">{s.player.role} • Sold to {FRANCHISES[s.franchiseId].name}</p>
                </div>
              </div>
              <span className="text-emerald-400 text-sm font-mono-num">₹{s.amountCrores.toFixed(2)} Cr</span>
            </div>
          ))}
        {listTab === 'UNSOLD' &&
          (state?.unsoldPlayers || []).map((u) => (
            <div key={u.id} className="flex items-center justify-between bg-[#091124] p-3 rounded-xl border border-white/10 text-xs font-bold">
              <span>{getCountryFlagEmoji(u.nationality)} {u.name} ({u.role})</span>
              <span className="text-red-400 font-mono-num">Base ₹{u.basePriceCrores.toFixed(2)} Cr</span>
            </div>
          ))}
        {listTab === 'REMAINING' &&
          remainingPlayers.slice(0, 80).map((r) => (
            <div key={r.id} className="flex items-center justify-between bg-[#091124] p-3 rounded-xl border border-white/10 text-xs font-bold">
              <span>{getCountryFlagEmoji(r.nationality)} {r.name} ({r.role} • {r.tier})</span>
              <span className="text-sky-300 font-mono-num">Base ₹{r.basePriceCrores.toFixed(2)} Cr</span>
            </div>
          ))}
      </div>
    </div>
  );
};

export const SearchAndComparePanel: React.FC<{ mode: 'SEARCH' | 'COMPARE' }> = ({ mode }) => {
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [p1Id, setP1Id] = useState(ALL_VERIFIED_PLAYERS[0].id);
  const [p2Id, setP2Id] = useState(ALL_VERIFIED_PLAYERS[1].id);

  if (mode === 'SEARCH') {
    const matches = ALL_VERIFIED_PLAYERS.filter((p) => {
      const qMatch =
        !query.trim() ||
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.nationality.toLowerCase().includes(query.toLowerCase());
      const rMatch = roleFilter === 'ALL' || p.role === roleFilter;
      return qMatch && rMatch;
    }).slice(0, 40);

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search player name or country..."
            className="flex-1 min-w-[200px] bg-[#091124] border border-white/20 rounded-xl px-3 py-2 text-sm font-bold text-white"
          />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="bg-[#091124] border border-white/20 rounded-xl px-3 py-2 text-sm font-bold text-white"
          >
            <option value="ALL">All Roles</option>
            <option value="Top-order Batter">Top-order Batter</option>
            <option value="Middle-order Batter">Middle-order Batter</option>
            <option value="Finisher">Finisher</option>
            <option value="Wicketkeeper Batter">Wicketkeeper Batter</option>
            <option value="All-Rounder">All-Rounder</option>
            <option value="Fast Bowler">Fast Bowler</option>
            <option value="Spin Bowler">Spin Bowler</option>
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-96 overflow-y-auto">
          {matches.map((p) => (
            <div key={p.id} className="flex items-center justify-between bg-[#091124] p-3 rounded-xl border border-white/10">
              <div className="flex items-center space-x-3">
                <PlayerPortrait player={p} size="sm" />
                <div>
                  <p className="text-sm font-extrabold text-white">{p.name}</p>
                  <p className="text-[11px] font-bold text-gray-300">
                    {getCountryFlagEmoji(p.nationality)} {p.nationality} • {p.role}
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono-num font-bold text-amber-400">₹{p.basePriceCrores.toFixed(2)} Cr</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const p1: PlayerRecord = ALL_VERIFIED_PLAYERS.find((p) => p.id === p1Id) || ALL_VERIFIED_PLAYERS[0];
  const p2: PlayerRecord = ALL_VERIFIED_PLAYERS.find((p) => p.id === p2Id) || ALL_VERIFIED_PLAYERS[1];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <select value={p1Id} onChange={(e) => setP1Id(e.target.value)} className="bg-[#091124] border border-sky-400/50 rounded-xl px-3 py-2 text-sm font-bold text-white">
          {ALL_VERIFIED_PLAYERS.slice(0, 120).map((p) => (
            <option key={p.id} value={p.id}>{p.name} ({p.role})</option>
          ))}
        </select>
        <select value={p2Id} onChange={(e) => setP2Id(e.target.value)} className="bg-[#091124] border border-amber-400/50 rounded-xl px-3 py-2 text-sm font-bold text-white">
          {ALL_VERIFIED_PLAYERS.slice(0, 120).map((p) => (
            <option key={p.id} value={p.id}>{p.name} ({p.role})</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {[p1, p2].map((p) => (
          <div key={p.id} className="bg-[#091124] border border-white/15 rounded-2xl p-4 space-y-2 text-xs font-bold">
            <div className="flex items-center space-x-3">
              <PlayerPortrait player={p} size="md" />
              <div>
                <h4 className="text-base font-display font-extrabold text-white">{p.name}</h4>
                <p className="text-sky-300">{getCountryFlagEmoji(p.nationality)} {p.nationality}</p>
              </div>
            </div>
            <div className="pt-2 space-y-1 border-t border-white/10">
              <p>Role: <span className="text-white">{p.role}</span></p>
              <p>Rating: <span className="text-amber-400">{p.rating}</span></p>
              <p>Base Price: <span className="text-emerald-400">₹{p.basePriceCrores.toFixed(2)} Cr</span></p>
              <p>Matches: <span className="text-white">{p.stats.matches}</span></p>
              <p>Runs: <span className="text-white">{p.stats.runs ?? 'Data unavailable'}</span></p>
              <p>Strike Rate: <span className="text-white">{p.stats.strikeRate ?? 'Data unavailable'}</span></p>
              <p>Wickets: <span className="text-white">{p.stats.wickets ?? 'Data unavailable'}</span></p>
              <p>Economy: <span className="text-white">{p.stats.economy ?? 'Data unavailable'}</span></p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SystemSettingsAndMultiplayerPanel: React.FC<{
  mode: 'AUCTION_SETTINGS' | 'AUDIO_CAMERA' | 'SAVE_RESUME' | 'MULTIPLAYER' | 'SUMMARY';
}> = ({ mode }) => {
  const {
    state,
    updateConfig,
    resetAuction,
    audioSettings,
    updateAudioSettings,
    cameraMode,
    setCameraMode,
    autoSuspenseCamera,
    setAutoSuspenseCamera,
    manualSaveAuction,
    resumeFromSlot,
    createRoom,
    joinRoom,
    getInviteUrl,
  } = useAuction();

  const [purse, setPurse] = useState(state?.config?.initialPurseCrores ?? 120);
  const [maxSquad, setMaxSquad] = useState(state?.config?.maxSquadSize ?? 25);
  const [maxOS, setMaxOS] = useState(state?.config?.maxOverseasPlayers ?? 8);
  const [timerSec, setTimerSec] = useState(state?.config?.bidTimerSeconds ?? 15);
  const [saveName, setSaveName] = useState('');
  const [savedList, setSavedList] = useState<SavedAuctionSlot[]>([]);
  const [roomNameInput, setRoomNameInput] = useState('Friends Mega Auction');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const refreshSaves = () => {
    listSavedAuctions().then(setSavedList).catch(() => {});
  };

  useEffect(() => {
    if (mode === 'SAVE_RESUME') refreshSaves();
  }, [mode]);

  if (mode === 'AUCTION_SETTINGS') {
    return (
      <div className="bg-[#091124] border border-white/15 rounded-2xl p-5 space-y-4 text-sm font-bold">
        <h3 className="text-lg font-display font-extrabold text-white">Auction Rules & Custom Limits</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-gray-300 block mb-1">Initial Purse (Crores)</label>
            <div className="flex gap-2 mb-2">
              {[100, 120, 200].map((v) => (
                <button key={v} onClick={() => setPurse(v)} className={`px-3 py-1 rounded-lg text-xs ${purse === v ? 'bg-sky-500 text-black' : 'bg-white/10 text-white'}`}>
                  ₹{v} Cr
                </button>
              ))}
            </div>
            <input type="number" value={purse} onChange={(e) => setPurse(Number(e.target.value))} className="w-full bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-white" />
          </div>

          <div>
            <label className="text-xs text-gray-300 block mb-1">Max Squad Size</label>
            <div className="flex gap-2 mb-2">
              {[25, 30].map((v) => (
                <button key={v} onClick={() => setMaxSquad(v)} className={`px-3 py-1 rounded-lg text-xs ${maxSquad === v ? 'bg-sky-500 text-black' : 'bg-white/10 text-white'}`}>
                  {v} Players
                </button>
              ))}
            </div>
            <input type="number" value={maxSquad} onChange={(e) => setMaxSquad(Number(e.target.value))} className="w-full bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-white" />
          </div>

          <div>
            <label className="text-xs text-gray-300 block mb-1">Max Overseas Players</label>
            <input type="number" value={maxOS} onChange={(e) => setMaxOS(Number(e.target.value))} className="w-full bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-white" />
          </div>

          <div>
            <label className="text-xs text-gray-300 block mb-1">Countdown Timer (Seconds)</label>
            <input type="number" value={timerSec} onChange={(e) => setTimerSec(Number(e.target.value))} className="w-full bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-white" />
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            onClick={() => {
              updateConfig({ initialPurseCrores: purse, maxSquadSize: maxSquad, maxOverseasPlayers: maxOS, bidTimerSeconds: timerSec });
              setStatusMsg('Settings updated!');
            }}
            className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-black font-extrabold text-xs uppercase"
          >
            Apply to Current Room
          </button>
          <button
            onClick={() => {
              if (window.confirm('Restart auction from Player 1 with these rules? Current progress will be reset.')) {
                resetAuction({ initialPurseCrores: purse, maxSquadSize: maxSquad, maxOverseasPlayers: maxOS, bidTimerSeconds: timerSec });
                setStatusMsg('Auction restarted with new rules!');
              }
            }}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase"
          >
            Start Fresh with Custom Rules
          </button>
        </div>
        {statusMsg && <p className="text-xs text-emerald-400">{statusMsg}</p>}
      </div>
    );
  }

  if (mode === 'AUDIO_CAMERA') {
    return (
      <div className="space-y-4 text-sm font-bold">
        <div className="bg-[#091124] border border-white/15 rounded-2xl p-5 space-y-4">
          <h3 className="text-lg font-display font-extrabold text-white">Audio Settings (No AI Voice / No Music)</h3>
          <label className="flex items-center justify-between bg-white/5 p-3 rounded-xl cursor-pointer">
            <span>Master Sound (Off = 100% Silent)</span>
            <input type="checkbox" checked={audioSettings.soundEnabled} onChange={(e) => updateAudioSettings({ soundEnabled: e.target.checked })} className="w-5 h-5" />
          </label>
          <label className="flex items-center justify-between bg-white/5 p-3 rounded-xl cursor-pointer">
            <span>Subtle Countdown Tick (10s, 5s, Final 3s Only)</span>
            <input type="checkbox" checked={audioSettings.countdownTickEnabled} onChange={(e) => updateAudioSettings({ countdownTickEnabled: e.target.checked })} className="w-5 h-5" />
          </label>
          <div className="bg-white/5 p-3 rounded-xl">
            <div className="flex justify-between mb-1">
              <span>Countdown Tick Volume</span>
              <span className="text-sky-400">{Math.round(audioSettings.volume * 100)}%</span>
            </div>
            <input type="range" min={0} max={1} step={0.05} value={audioSettings.volume} onChange={(e) => updateAudioSettings({ volume: Number(e.target.value) })} className="w-full" />
          </div>
        </div>

        <div className="bg-[#091124] border border-white/15 rounded-2xl p-5 space-y-3">
          <h3 className="text-lg font-display font-extrabold text-white">Camera Settings</h3>
          <label className="flex items-center justify-between bg-white/5 p-3 rounded-xl cursor-pointer">
            <span>Smart Final-5s Suspense Camera</span>
            <input type="checkbox" checked={autoSuspenseCamera} onChange={(e) => setAutoSuspenseCamera(e.target.checked)} className="w-5 h-5" />
          </label>
          <div className="flex flex-wrap gap-2">
            {(['OVERVIEW', 'STAGE', 'AUCTIONEER', 'FREE'] as const).map((c) => (
              <button key={c} onClick={() => setCameraMode(c)} className={`px-3 py-2 rounded-xl text-xs ${cameraMode === c ? 'bg-sky-500 text-black' : 'bg-white/10 text-white'}`}>
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'SAVE_RESUME') {
    return (
      <div className="space-y-4 text-sm font-bold">
        <div className="bg-[#091124] border border-white/15 rounded-2xl p-4 flex flex-wrap gap-2">
          <input
            type="text"
            value={saveName}
            onChange={(e) => setSaveName(e.target.value)}
            placeholder="Save slot name (optional)..."
            className="flex-1 bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-white"
          />
          <button
            onClick={async () => {
              await manualSaveAuction(saveName);
              setSaveName('');
              refreshSaves();
            }}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-extrabold uppercase"
          >
            Save Now
          </button>
        </div>

        <div className="space-y-2">
          {savedList.map((slot) => (
            <div key={slot.id} className="bg-[#091124] border border-white/10 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-white">{slot.name}</p>
                <p className="text-xs text-gray-400">
                  {slot.soldCount} Sold • At {slot.currentPlayerName} • {new Date(slot.updatedAt).toLocaleString()}
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => resumeFromSlot(slot)} className="px-3 py-1.5 rounded-lg bg-sky-500 text-black text-xs font-extrabold">
                  Resume
                </button>
                <button
                  onClick={async () => {
                    const next = window.prompt('Rename save:', slot.name);
                    if (next) {
                      await renameSavedAuction(slot.id, next);
                      refreshSaves();
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-xs"
                >
                  Rename
                </button>
                <button
                  onClick={async () => {
                    if (window.confirm(`Delete "${slot.name}"?`)) {
                      await deleteSavedAuction(slot.id);
                      refreshSaves();
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg bg-red-600/80 text-white text-xs"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 'MULTIPLAYER') {
    const inviteUrl = getInviteUrl();
    return (
      <div className="space-y-4 text-sm font-bold">
        <div className="bg-[#091124] border border-sky-500/40 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-gray-400 uppercase">Current Active Room Code</p>
            <p className="text-2xl font-mono-num font-extrabold text-amber-400">{state?.roomId}</p>
            <p className="text-xs text-sky-300 mt-1 break-all">{inviteUrl}</p>
          </div>
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(inviteUrl);
                setStatusMsg('Invite link copied to clipboard!');
              } catch {
                window.prompt('Copy invite link:', inviteUrl);
              }
            }}
            className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold text-xs uppercase"
          >
            Copy Invite Link
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-[#091124] border border-white/10 rounded-2xl p-4 space-y-3">
            <h4 className="text-white">Create New Multiplayer Room</h4>
            <input value={roomNameInput} onChange={(e) => setRoomNameInput(e.target.value)} className="w-full bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-white" />
            <button
              onClick={async () => {
                const id = await createRoom(roomNameInput);
                if (id) setStatusMsg(`Created & joined room: ${id}`);
              }}
              className="w-full py-2 rounded-xl bg-emerald-500 text-black font-extrabold text-xs uppercase"
            >
              Create Room
            </button>
          </div>

          <div className="bg-[#091124] border border-white/10 rounded-2xl p-4 space-y-3">
            <h4 className="text-white">Join Room by Code</h4>
            <input value={joinCodeInput} onChange={(e) => setJoinCodeInput(e.target.value)} placeholder="e.g. room_ABC123" className="w-full bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-white" />
            <button
              onClick={() => {
                joinRoom(joinCodeInput);
                setStatusMsg(`Joining ${joinCodeInput}...`);
              }}
              className="w-full py-2 rounded-xl bg-sky-500 text-black font-extrabold text-xs uppercase"
            >
              Join Room
            </button>
          </div>
        </div>
        {statusMsg && <p className="text-xs text-emerald-400">{statusMsg}</p>}
      </div>
    );
  }

  // AUCTION SUMMARY
  const sold = state?.soldPlayers || [];
  const totalSpend = sold.reduce((s, x) => s + x.amountCrores, 0);
  const topBuys = [...sold].sort((a, b) => b.amountCrores - a.amountCrores).slice(0, 6);

  return (
    <div className="space-y-4 text-sm font-bold">
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-[#091124] p-4 rounded-2xl border border-white/10">
          <span className="text-xs text-gray-400 block">TOTAL SPENT</span>
          <span className="text-xl font-mono-num text-amber-400">₹{totalSpend.toFixed(2)} Cr</span>
        </div>
        <div className="bg-[#091124] p-4 rounded-2xl border border-white/10">
          <span className="text-xs text-gray-400 block">PLAYERS SOLD</span>
          <span className="text-xl font-mono-num text-emerald-400">{sold.length}</span>
        </div>
        <div className="bg-[#091124] p-4 rounded-2xl border border-white/10">
          <span className="text-xs text-gray-400 block">UNSOLD</span>
          <span className="text-xl font-mono-num text-red-400">{state?.unsoldPlayers.length ?? 0}</span>
        </div>
      </div>

      <div className="bg-[#091124] p-4 rounded-2xl border border-white/10 space-y-2">
        <h4 className="text-amber-400 uppercase text-xs">Highest Signings</h4>
        {topBuys.length === 0 ? (
          <p className="text-xs text-gray-400">No players sold yet.</p>
        ) : (
          topBuys.map((b, i) => (
            <div key={i} className="flex justify-between bg-white/5 p-2.5 rounded-xl text-xs">
              <span>{i + 1}. {b.player.name} → {FRANCHISES[b.franchiseId].name}</span>
              <span className="text-emerald-400 font-mono-num">₹{b.amountCrores.toFixed(2)} Cr</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
