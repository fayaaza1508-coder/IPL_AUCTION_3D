import React, { useState } from 'react';
import { useAuction } from '../../context/AuctionContext';
import { FRANCHISES, FRANCHISE_IDS, FranchiseId } from '@auction/shared';
import { Copy, Check, Play, Users, Lock, PlusCircle, LogIn, ShieldCheck } from 'lucide-react';

export const MultiplayerLobbyModal: React.FC = () => {
  const {
    state,
    userId,
    userName,
    setUserName,
    isHost,
    selectedFranchise,
    selectFranchise,
    startAuction,
    updateConfig,
    createRoom,
    joinRoom,
    getInviteUrl,
    pendingResumeSlot,
    resumeFromSlot,
    dismissResumePrompt,
  } = useAuction();

  const [copied, setCopied] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [newRoomName, setNewRoomName] = useState('Friends IPL Mega Auction');
  const [nameInput, setNameInput] = useState(userName);

  // Only show pre-game lobby when room is waiting to start
  if (!state || state.status !== 'WAITING') return null;

  const participants = state.participants || [];
  const config = state.config;

  const handleCopyInvite = async () => {
    const url = getInviteUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt('Copy this multiplayer invite link:', url);
    }
  };

  const handleApplyName = () => {
    if (nameInput.trim()) {
      setUserName(nameInput.trim());
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-2 sm:p-5 bg-[#030712]/75 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-5xl bg-gradient-to-br from-[#09142c] via-[#070f22] to-[#0a1328] border-2 border-cyan-400/50 rounded-3xl shadow-2xl overflow-hidden my-auto">
        {/* Cricket 24 Style Vibrant Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#0284c7]/30 via-[#1d4ed8]/25 to-[#7c3aed]/30 border-b border-white/15 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center font-display font-extrabold text-black text-base shadow-lg">
              IPL
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-display font-extrabold text-white tracking-wide uppercase">
                {state.roomName}
              </h1>
              <p className="text-xs font-bold text-cyan-300 flex items-center space-x-2">
                <span>ROOM CODE: <strong className="text-amber-300 font-mono-num">{state.roomId}</strong></span>
                <span>•</span>
                <span>{isHost ? 'YOU ARE HOST' : 'JOINED AS PLAYER'}</span>
              </p>
            </div>
          </div>

          {/* One-Click Multiplayer Invite Link Button */}
          <div className="flex items-center space-x-2">
            <button
              onClick={handleCopyInvite}
              className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold text-xs uppercase shadow-lg transition active:scale-95"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Invite Link Copied!' : 'Copy Invite Link'}</span>
            </button>
          </div>
        </div>

        {/* Resume Autosave Banner if available */}
        {pendingResumeSlot && (
          <div className="mx-5 mt-4 bg-emerald-950/70 border-2 border-emerald-400 rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-bold text-white">
              Autosaved session detected ({pendingResumeSlot.soldCount} players sold • At{' '}
              <strong className="text-amber-300">{pendingResumeSlot.currentPlayerName}</strong>)
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => resumeFromSlot(pendingResumeSlot)}
                className="px-3 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-extrabold uppercase"
              >
                Resume Saved Auction
              </button>
              <button
                onClick={dismissResumePrompt}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase"
              >
                Ignore
              </button>
            </div>
          </div>
        )}

        <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* LEFT: Player Name, Room Switch & Connected Players */}
          <div className="lg:col-span-4 space-y-3">
            {/* Manager Name */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-3 space-y-2">
              <label className="text-[11px] font-extrabold text-cyan-300 uppercase">Your Manager Name</label>
              <div className="flex gap-2">
                <input
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  onBlur={handleApplyName}
                  className="flex-1 bg-black/50 border border-white/20 rounded-xl px-3 py-1.5 text-sm font-bold text-white"
                  placeholder="Enter your name"
                />
                <button
                  onClick={handleApplyName}
                  className="px-3 py-1.5 rounded-xl bg-sky-500 text-black font-extrabold text-xs"
                >
                  Save
                </button>
              </div>
            </div>

            {/* Connected Friends List */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-white uppercase flex items-center space-x-1.5">
                  <Users className="w-4 h-4 text-cyan-400" />
                  <span>Connected Players ({participants.length})</span>
                </span>
              </div>
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {participants.map((p) => (
                  <div
                    key={p.userId}
                    className="flex items-center justify-between bg-black/40 px-2.5 py-1.5 rounded-xl text-xs font-bold"
                  >
                    <span className="text-white truncate">
                      {p.userName} {p.userId === userId ? '(You)' : ''} {p.isHost ? '👑' : ''}
                    </span>
                    <span className="text-amber-300 font-display">
                      {p.franchiseId || 'Picking...'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Host / Join Room Switcher */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-3 space-y-2">
              <span className="text-[11px] font-extrabold text-amber-300 uppercase block">
                Host New Room or Join Friend
              </span>
              <div className="flex gap-1.5">
                <input
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  className="flex-1 bg-black/50 border border-white/20 rounded-xl px-2.5 py-1.5 text-xs font-bold text-white"
                  placeholder="New Room Name"
                />
                <button
                  onClick={() => createRoom(newRoomName)}
                  className="px-2.5 py-1.5 rounded-xl bg-emerald-500 text-black font-extrabold text-xs flex items-center space-x-1"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Host</span>
                </button>
              </div>
              <div className="flex gap-1.5">
                <input
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  className="flex-1 bg-black/50 border border-white/20 rounded-xl px-2.5 py-1.5 text-xs font-bold text-white"
                  placeholder="Enter Room Code..."
                />
                <button
                  onClick={() => joinRoom(joinCode)}
                  className="px-2.5 py-1.5 rounded-xl bg-sky-500 text-black font-extrabold text-xs flex items-center space-x-1"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Join</span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: Pick & Lock Your Franchise + Host Settings + Start Button */}
          <div className="lg:col-span-8 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h2 className="text-sm font-display font-extrabold text-white uppercase flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Select Your Franchise (Locks When Auction Starts)</span>
                </h2>
                <span className="text-[11px] font-bold text-amber-300 flex items-center space-x-1">
                  <Lock className="w-3 h-3" />
                  <span>Unclaimed teams played by AI</span>
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {FRANCHISE_IDS.map((id: FranchiseId) => {
                  const info = FRANCHISES[id];
                  const team = state.teams[id];
                  const claimedByOther = !team.isAI && team.assignedUserId && team.assignedUserId !== userId;
                  const isMine = selectedFranchise === id && (!team.assignedUserId || team.assignedUserId === userId);

                  return (
                    <button
                      key={id}
                      disabled={Boolean(claimedByOther)}
                      onClick={() => selectFranchise(id)}
                      className={`p-2.5 rounded-2xl border-2 text-center transition relative overflow-hidden flex flex-col items-center space-y-1 ${
                        isMine
                          ? 'bg-sky-500/25 border-cyan-300 ring-2 ring-cyan-400 shadow-lg'
                          : claimedByOther
                          ? 'bg-black/40 border-white/10 opacity-60 cursor-not-allowed'
                          : 'bg-white/5 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      <img src={info.logo} alt={id} className="w-10 h-10 rounded-full" />
                      <span className="text-sm font-display font-extrabold text-white">{id}</span>
                      <span className="text-[10px] font-bold truncate w-full text-gray-300">
                        {claimedByOther
                          ? `Taken: ${team.assignedUserName}`
                          : isMine
                          ? 'YOUR PICK'
                          : 'Available (AI)'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Host Quick Settings + Launch Button */}
            <div className="bg-black/40 border border-white/15 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
              {isHost ? (
                <>
                  <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
                    <div>
                      <span className="text-gray-400 block text-[10px]">PURSE</span>
                      <select
                        value={config.initialPurseCrores}
                        onChange={(e) => updateConfig({ initialPurseCrores: Number(e.target.value) })}
                        className="bg-[#091124] border border-white/20 rounded-lg px-2 py-1 text-amber-300 font-bold"
                      >
                        <option value={100}>₹100 Cr</option>
                        <option value={120}>₹120 Cr</option>
                        <option value={150}>₹150 Cr</option>
                        <option value={200}>₹200 Cr</option>
                      </select>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">MAX SQUAD</span>
                      <select
                        value={config.maxSquadSize}
                        onChange={(e) => updateConfig({ maxSquadSize: Number(e.target.value) })}
                        className="bg-[#091124] border border-white/20 rounded-lg px-2 py-1 text-sky-300 font-bold"
                      >
                        <option value={25}>25 Players</option>
                        <option value={30}>30 Players</option>
                      </select>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">TIMER</span>
                      <select
                        value={config.bidTimerSeconds}
                        onChange={(e) => updateConfig({ bidTimerSeconds: Number(e.target.value) })}
                        className="bg-[#091124] border border-white/20 rounded-lg px-2 py-1 text-white font-bold"
                      >
                        <option value={10}>10s Fast</option>
                        <option value={15}>15s Standard</option>
                        <option value={20}>20s Tactical</option>
                      </select>
                    </div>
                  </div>

                  <button
                    onClick={startAuction}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 hover:brightness-110 text-black font-display font-extrabold text-sm sm:text-base uppercase shadow-xl flex items-center space-x-2 transition active:scale-95"
                  >
                    <Play className="w-5 h-5 fill-black" />
                    <span>Lock Teams & Start Auction</span>
                  </button>
                </>
              ) : (
                <div className="w-full text-center py-2 text-sm font-bold text-amber-300">
                  Team Selected ({selectedFranchise})! Waiting for the Host to start the auction...
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
