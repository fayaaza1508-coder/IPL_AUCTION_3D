import React, { useState } from 'react';
import { useAuction } from '../../context/AuctionContext';
import { FRANCHISES, FRANCHISE_IDS } from '@auction/shared';
import { ChevronLeft, ChevronRight, Crown, Lock } from 'lucide-react';

export const VerticalTeamSidebar: React.FC = () => {
  const { state, selectedFranchise, selectFranchise, isTeamLocked } = useAuction();
  const [collapsed, setCollapsed] = useState(false);

  const highestBidder = state?.currentHighestBidder;

  if (!state || state.status === 'WAITING') return null;

  return (
    <div className="pointer-events-auto fixed left-2 top-16 bottom-20 z-20 flex items-center">
      {collapsed ? (
        <button
          onClick={() => setCollapsed(false)}
          className="bg-[#08122b]/95 border border-cyan-400/50 text-white p-2 rounded-xl shadow-xl hover:bg-sky-900/60 transition flex flex-col items-center space-y-1"
          title="Show All 10 Franchises"
        >
          <ChevronRight className="w-5 h-5 text-cyan-300" />
          <span className="text-[10px] font-display font-extrabold uppercase [writing-mode:vertical-rl]">
            TEAMS (10)
          </span>
        </button>
      ) : (
        <div className="bg-[#070d1e]/90 backdrop-blur-xl border border-cyan-400/30 rounded-2xl shadow-2xl w-44 sm:w-48 max-h-full flex flex-col overflow-hidden">
          <div className="flex items-center justify-between px-2.5 py-2 border-b border-white/10 bg-gradient-to-r from-[#0c1d45] to-[#08122b]">
            <span className="text-[11px] font-display font-extrabold tracking-wider text-cyan-300 uppercase flex items-center space-x-1">
              <span>TEAMS (10)</span>
              {isTeamLocked && <Lock className="w-3 h-3 text-amber-400" />}
            </span>
            <button
              onClick={() => setCollapsed(true)}
              className="p-1 rounded-lg hover:bg-white/10 text-gray-300"
              title="Collapse Sidebar"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-y-auto flex-1 divide-y divide-white/5 p-1 space-y-0.5">
            {FRANCHISE_IDS.map((id) => {
              const info = FRANCHISES[id];
              const team = state.teams[id];
              const purse = team?.remainingPurseCrores ?? info.defaultPurseCrores;
              const squadCount = team?.totalSquadCount ?? 0;
              const maxSquad = state.config?.maxSquadSize ?? 25;
              const isSelected = selectedFranchise === id;
              const isLeading = highestBidder === id;

              return (
                <button
                  key={id}
                  onClick={() => {
                    if (!isTeamLocked) selectFranchise(id);
                  }}
                  className={`w-full flex items-center justify-between px-2 py-1.5 rounded-xl transition text-left relative overflow-hidden border ${
                    isLeading
                      ? 'bg-amber-500/25 border-amber-400 shadow-md'
                      : isSelected
                      ? 'bg-cyan-500/25 border-cyan-400'
                      : 'bg-white/[0.03] border-transparent'
                  } ${isTeamLocked ? 'cursor-default' : 'hover:bg-white/10 cursor-pointer'}`}
                >
                  <span className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: info.primaryColor }} />

                  <div className="flex items-center space-x-2 pl-1 min-w-0">
                    <img src={info.logo} alt={id} className="w-6 h-6 rounded-full border border-white/25 shrink-0" />
                    <div className="min-w-0">
                      <div className="flex items-center space-x-1">
                        <span className="text-xs font-display font-extrabold text-white">{id}</span>
                        {isLeading && <Crown className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />}
                      </div>
                      <p className="text-[9px] font-bold text-gray-300 truncate">
                        {isSelected ? 'LOCKED (YOU)' : `${squadCount}/${maxSquad} • ${team?.isAI ? 'AI' : team?.assignedUserName || 'Human'}`}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-mono-num font-extrabold text-amber-300 shrink-0 ml-1">
                    ₹{purse.toFixed(1)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
