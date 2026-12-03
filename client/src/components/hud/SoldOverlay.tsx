import React from 'react';
import { useAuction } from '../../context/AuctionContext';
import { FRANCHISES, getCountryFlagEmoji } from '@auction/shared';
import { PlayerPortrait } from '../common/PlayerPortrait';

export const SoldOverlay: React.FC = () => {
  const { soldOverlayData, unsoldOverlayData } = useAuction();

  if (soldOverlayData) {
    const { player, franchiseId, amountCrores } = soldOverlayData;
    const team = FRANCHISES[franchiseId];

    return (
      <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm">
        <div
          className="w-full max-w-lg rounded-3xl border-4 p-6 shadow-2xl text-center bg-[#060d1f]/95 animate-bid-raise"
          style={{
            borderColor: team.primaryColor,
            boxShadow: `0 0 60px ${team.primaryColor}66`,
          }}
        >
          {/* Main Banner */}
          <div
            className="inline-block px-5 py-1.5 rounded-full text-xs sm:text-sm font-display font-extrabold uppercase tracking-widest mb-4"
            style={{ backgroundColor: team.primaryColor, color: team.textColor }}
          >
            PLAYER SOLD
          </div>

          {/* Real Player Portrait Card */}
          <div className="flex justify-center mb-4">
            <PlayerPortrait player={player} size="xl" />
          </div>

          {/* Player Name */}
          <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-white tracking-wide uppercase mb-1">
            {player.name}
          </h2>
          <p className="text-sm font-bold text-sky-300 mb-5">
            {getCountryFlagEmoji(player.nationality)} {player.nationality} • {player.role}
          </p>

          {/* SOLD TO TEAM */}
          <div className="flex items-center justify-center space-x-3 bg-white/5 border border-white/15 rounded-2xl p-3.5 mb-4">
            <img src={team.logo} alt={team.name} className="w-11 h-11 rounded-full border-2 border-white/30" />
            <div className="text-left">
              <span className="text-[11px] font-bold text-gray-300 uppercase tracking-wider block">
                SOLD TO
              </span>
              <span className="text-lg sm:text-xl font-display font-extrabold text-white">
                {team.name}
              </span>
            </div>
          </div>

          {/* Final Price */}
          <div className="bg-emerald-950/70 border-2 border-emerald-400 rounded-2xl py-3 px-6 inline-block">
            <span className="text-2xl sm:text-3xl font-mono-num font-extrabold text-emerald-300">
              ₹ {amountCrores.toFixed(2)} Cr
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (unsoldOverlayData) {
    const { player } = unsoldOverlayData;

    return (
      <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm">
        <div className="w-full max-w-md rounded-3xl border-4 border-red-500 p-6 shadow-2xl text-center bg-[#090d1a]/95 animate-bid-raise">
          <div className="inline-block px-5 py-1.5 rounded-full bg-red-600 text-white text-xs sm:text-sm font-display font-extrabold uppercase tracking-widest mb-4">
            UNSOLD
          </div>

          <div className="flex justify-center mb-4">
            <PlayerPortrait player={player} size="xl" />
          </div>

          <h2 className="text-2xl font-display font-extrabold text-white uppercase mb-1">
            {player.name}
          </h2>
          <p className="text-sm font-bold text-gray-300 mb-3">
            {getCountryFlagEmoji(player.nationality)} {player.nationality} • {player.role}
          </p>
          <p className="text-base font-mono-num font-bold text-red-400">
            Base Price: ₹ {player.basePriceCrores.toFixed(2)} Cr
          </p>
        </div>
      </div>
    );
  }

  return null;
};
