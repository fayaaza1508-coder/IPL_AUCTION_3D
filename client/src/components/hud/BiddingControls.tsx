import React from 'react';
import { useAuction } from '../../context/AuctionContext';
import { FRANCHISES, getMinimumBidIncrement } from '@auction/shared';
import { Play, Pause, Hand, Lock } from 'lucide-react';

export const BiddingControls: React.FC = () => {
  const {
    state,
    isHost,
    isTeamLocked,
    selectedFranchise,
    placeBid,
    startAuction,
    togglePause,
    bidError,
  } = useAuction();

  const status = state?.status || 'WAITING';
  const player = state?.currentPlayer;
  const currentBid = state?.currentBidAmountCrores || 0;
  const highestBidder = state?.currentHighestBidder;

  const isBiddingActive = status === 'BIDDING' || status === 'FINAL_CALL';
  const isHighestBidder = state?.currentHighestBidder === selectedFranchise;

  const myTeam = state?.teams[selectedFranchise];
  const myInfo = FRANCHISES[selectedFranchise];
  const purse = myTeam?.remainingPurseCrores ?? myInfo.defaultPurseCrores;
  const squadCount = myTeam?.totalSquadCount ?? 0;
  const maxSquad = state?.config?.maxSquadSize ?? 25;

  const minIncrement = getMinimumBidIncrement(currentBid);
  const nextMinBid =
    highestBidder === null && player
      ? player.basePriceCrores
      : Number((currentBid + minIncrement).toFixed(2));

  if (status === 'WAITING') return null;

  return (
    <div className="pointer-events-auto flex flex-col items-center space-y-1.5 w-full">
      {bidError && (
        <div className="bg-red-950/95 border border-red-400 text-red-100 px-4 py-1 rounded-xl text-xs font-bold shadow-lg">
          {bidError}
        </div>
      )}

      {/* ULTRA-SLIM SINGLE-ROW BOTTOM BID BAR — Keeps All 10 Arena Tables 100% Visible! */}
      <div className="w-full max-w-3xl bg-gradient-to-r from-[#070f23]/95 via-[#0a1633]/95 to-[#070f23]/95 backdrop-blur-xl px-3 py-2 rounded-2xl border-2 border-cyan-400/40 shadow-2xl flex flex-wrap items-center justify-between gap-2">
        {/* Left: Locked Franchise + Purse */}
        <div className="flex items-center space-x-2">
          <img src={myInfo.logo} alt={selectedFranchise} className="w-8 h-8 rounded-full border border-white/25" />
          <div>
            <div className="flex items-center space-x-1">
              <span className="text-xs sm:text-sm font-display font-extrabold text-white">
                {selectedFranchise}
              </span>
              {isTeamLocked && (
                <span title="Team Locked for Session">
                  <Lock className="w-3 h-3 text-amber-400" />
                </span>
              )}
            </div>
            <p className="text-[11px] font-bold text-amber-300 font-mono-num leading-none">
              ₹{purse.toFixed(2)} Cr • {squadCount}/{maxSquad}
            </p>
          </div>
        </div>

        {/* Center + Right: Host Pause + Bid Paddle Buttons */}
        <div className="flex items-center space-x-2 flex-1 justify-end">
          {status === 'COMPLETED' && isHost ? (
            <button
              onClick={startAuction}
              className="px-4 py-2 rounded-xl bg-emerald-500 text-black font-display font-extrabold text-xs uppercase flex items-center space-x-1"
            >
              <Play className="w-4 h-4 fill-black" />
              <span>Restart</span>
            </button>
          ) : (
            isHost && (
              <button
                onClick={togglePause}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center space-x-1 transition"
              >
                {state?.isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{state?.isPaused ? 'RESUME' : 'PAUSE'}</span>
              </button>
            )
          )}

          {/* Primary Raise Paddle Button */}
          <button
            disabled={!isBiddingActive || isHighestBidder}
            onClick={() => placeBid(nextMinBid)}
            className={`px-4 sm:px-6 py-2 rounded-xl font-display font-extrabold text-xs sm:text-sm flex items-center space-x-2 shadow-lg transition active:scale-95 ${
              isHighestBidder
                ? 'bg-amber-600/40 text-amber-200 cursor-not-allowed border border-amber-400/40'
                : !isBiddingActive
                ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-black hover:brightness-110 ring-2 ring-amber-200'
            }`}
          >
            <Hand className="w-4 h-4" />
            <span>{isHighestBidder ? 'LEADING BID' : `BID ₹${nextMinBid.toFixed(2)} Cr`}</span>
          </button>

          <button
            disabled={!isBiddingActive || isHighestBidder}
            onClick={() => placeBid(Number((currentBid + 0.5).toFixed(2)))}
            className={`hidden sm:inline-flex px-3 py-2 rounded-xl text-xs font-extrabold transition ${
              !isBiddingActive || isHighestBidder
                ? 'bg-white/5 text-gray-500 cursor-not-allowed'
                : 'bg-sky-600 hover:bg-sky-500 text-white'
            }`}
          >
            +₹50L
          </button>

          <button
            disabled={!isBiddingActive || isHighestBidder}
            onClick={() => placeBid(Number((currentBid + 1.0).toFixed(2)))}
            className={`hidden sm:inline-flex px-3 py-2 rounded-xl text-xs font-extrabold transition ${
              !isBiddingActive || isHighestBidder
                ? 'bg-white/5 text-gray-500 cursor-not-allowed'
                : 'bg-purple-600 hover:bg-purple-500 text-white'
            }`}
          >
            +₹1Cr
          </button>
        </div>
      </div>
    </div>
  );
};
