import React, { useState } from 'react';
import { useAuction } from '../../context/AuctionContext';
import { FRANCHISES, FRANCHISE_IDS, getCountryFlagEmoji } from '@auction/shared';
import { Clock, Menu, Volume2, VolumeX, Wifi, WifiOff, ShieldCheck, Copy, Check } from 'lucide-react';
import { CameraSwitcher } from './CameraSwitcher';
import { PlayerPortrait } from '../common/PlayerPortrait';

interface BroadcastOverlayProps {
  onOpenMenu: () => void;
}

export const BroadcastOverlay: React.FC<BroadcastOverlayProps> = ({ onOpenMenu }) => {
  const {
    state,
    isConnected,
    activeBidAlert,
    audioSettings,
    updateAudioSettings,
    wakeLockActive,
    getInviteUrl,
  } = useAuction();

  const [copiedLink, setCopiedLink] = useState(false);

  const player = state?.currentPlayer;
  const currentBid = state?.currentBidAmountCrores || 0;
  const highestBidder = state?.currentHighestBidder;
  const winningTeam = highestBidder ? FRANCHISES[highestBidder] : null;
  const timer = state?.timerSeconds ?? 15;
  const status = state?.status || 'WAITING';
  const isFinal10 = (status === 'BIDDING' || status === 'FINAL_CALL') && timer <= 10;
  const isFinal5 = (status === 'BIDDING' || status === 'FINAL_CALL') && timer <= 5;

  const toggleQuickSound = () => {
    const next = !audioSettings.soundEnabled;
    updateAudioSettings({
      soundEnabled: next,
      countdownTickEnabled: next ? true : audioSettings.countdownTickEnabled,
    });
  };

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(getInviteUrl());
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      window.prompt('Invite link:', getInviteUrl());
    }
  };

  return (
    <>
      {/* TOP BROADCAST HEADER */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-20 p-2 sm:p-3 flex flex-col space-y-2">
        <div className="flex items-center justify-between w-full gap-2">
          {/* Left: Hamburger Menu + Brand & Invite Quick Copy */}
          <div className="pointer-events-auto flex items-center space-x-2 bg-gradient-to-r from-[#08122b]/95 to-[#0b1938]/95 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-cyan-400/40 shadow-xl">
            <button
              onClick={onOpenMenu}
              className="p-2 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 hover:brightness-110 text-white shadow transition active:scale-95"
              aria-label="Open Navigation Menu"
              title="Three-Line Menu: Squads, Purse, Stats, Sets, Settings, Save"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="hidden sm:block">
              <div className="flex items-center space-x-2">
                <h1 className="text-sm font-display font-extrabold tracking-wider text-white">
                  IPL AUCTION 3D
                </h1>
                <span
                  className={`inline-flex items-center space-x-1 text-[10px] px-1.5 py-0.5 rounded-full font-extrabold ${
                    isConnected ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'
                  }`}
                >
                  {isConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                  <span>{isConnected ? 'LIVE' : 'RETRY'}</span>
                </span>
              </div>
              <div className="flex items-center space-x-2 text-[10px] font-bold text-cyan-300">
                <button onClick={handleCopyInvite} className="inline-flex items-center space-x-1 hover:text-amber-300 transition">
                  {copiedLink ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedLink ? 'Copied!' : `Invite (${state?.roomId || ''})`}</span>
                </button>
                {wakeLockActive && (
                  <span className="inline-flex items-center text-emerald-400">
                    <ShieldCheck className="w-3 h-3 mr-0.5" />
                    On
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Center: Camera View Switcher & Audio Mute Toggle */}
          <div className="pointer-events-auto flex items-center space-x-2">
            <CameraSwitcher />
            <button
              onClick={toggleQuickSound}
              className={`p-2 rounded-xl border shadow-lg transition ${
                audioSettings.soundEnabled
                  ? 'bg-cyan-500/25 border-cyan-400 text-cyan-300'
                  : 'bg-[#070d1e]/95 border-white/15 text-gray-400 hover:text-white'
              }`}
              title={audioSettings.soundEnabled ? 'Mute Audio' : 'Enable Optional Countdown Tick'}
            >
              {audioSettings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>

          {/* Right: Bold Countdown Timer */}
          <div
            className={`pointer-events-auto flex items-center space-x-2 px-3 py-1.5 rounded-xl border shadow-xl transition-all ${
              isFinal5
                ? 'bg-red-950/95 border-red-400 ring-2 ring-red-500/50 animate-pulse'
                : isFinal10
                ? 'bg-amber-950/95 border-amber-400'
                : 'bg-[#070d1e]/95 border-cyan-400/30'
            }`}
          >
            <Clock className={`w-4 h-4 ${isFinal5 ? 'text-red-400' : isFinal10 ? 'text-amber-400' : 'text-cyan-400'}`} />
            <div className="flex flex-col text-right">
              <span className="text-[9px] font-extrabold text-gray-300 uppercase leading-none">
                {status === 'FINAL_CALL' ? 'FINAL CALL' : 'TIMER'}
              </span>
              <span className={`text-lg font-mono-num font-extrabold leading-tight ${isFinal5 ? 'text-red-300' : isFinal10 ? 'text-amber-300' : 'text-white'}`}>
                {timer}s
              </span>
            </div>
          </div>
        </div>

        {activeBidAlert && (
          <div className="pointer-events-none mx-auto bg-gradient-to-r from-[#0c265a] via-[#13387d] to-[#0c265a] border border-amber-400/80 text-white font-display font-extrabold px-5 py-1 rounded-full shadow-xl text-xs tracking-wide">
            {activeBidAlert}
          </div>
        )}
      </div>

      {/* TOP-RIGHT FLOATING PLAYER BROADCAST CARD (Keeps Center & Bottom 3D Arena 100% Unobstructed!) */}
      {player && state?.status !== 'WAITING' && (
        <div className="pointer-events-auto fixed top-16 right-2 sm:right-3 z-20 w-64 sm:w-72 bg-gradient-to-br from-[#09142c]/95 via-[#0b1938]/95 to-[#070f22]/95 backdrop-blur-xl border-2 border-cyan-400/45 rounded-2xl p-3 shadow-2xl">
          <div className="flex items-center space-x-2.5 mb-2.5">
            <PlayerPortrait player={player} size="md" />
            <div className="min-w-0 flex-1">
              <span className="text-[10px] font-extrabold text-amber-400 uppercase tracking-wider block">
                {player.tier} • {getCountryFlagEmoji(player.nationality)} {player.nationality}
              </span>
              <h2 className="text-sm sm:text-base font-display font-extrabold text-white leading-tight truncate">
                {player.name}
              </h2>
              <p className="text-[11px] font-bold text-cyan-300 truncate">{player.role}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="bg-black/45 px-2.5 py-1.5 rounded-xl border border-white/10">
              <span className="text-[9px] font-bold text-gray-400 uppercase block">Base Price</span>
              <span className="text-xs sm:text-sm font-mono-num font-extrabold text-white">
                ₹{player.basePriceCrores.toFixed(2)} Cr
              </span>
            </div>
            <div className="bg-[#082f49] px-2.5 py-1.5 rounded-xl border border-cyan-400/60">
              <span className="text-[9px] font-bold text-amber-300 uppercase block">Current Bid</span>
              <span className="text-xs sm:text-sm font-mono-num font-extrabold text-white">
                ₹{currentBid.toFixed(2)} Cr
              </span>
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between bg-black/50 px-2.5 py-1.5 rounded-xl border border-white/10">
            <span className="text-[10px] font-bold text-gray-300 uppercase">Leader</span>
            {winningTeam ? (
              <div className="flex items-center space-x-1.5">
                <img src={winningTeam.logo} alt={winningTeam.abbreviation} className="w-5 h-5 rounded-full" />
                <span className="text-xs font-display font-extrabold text-amber-300">{winningTeam.name}</span>
              </div>
            ) : (
              <span className="text-xs font-bold text-gray-400">Open for Bids</span>
            )}
          </div>
        </div>
      )}
    </>
  );
};
