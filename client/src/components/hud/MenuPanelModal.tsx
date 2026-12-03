import React from 'react';
import { useAuction, ActiveMenuPanel } from '../../context/AuctionContext';
import { X } from 'lucide-react';
import { TeamPursePanel, TeamSquadsPanel, TeamNeedsPanel } from './MenuPanelsCore';
import {
  PlayerStatsAndHistoryPanel,
  SetsPoolsAndListsPanel,
  SearchAndComparePanel,
  SystemSettingsAndMultiplayerPanel,
} from './MenuPanelsAdvanced';

const PANEL_TITLES: Record<ActiveMenuPanel, string> = {
  BIDDING: 'Live Bidding Arena',
  TEAM_PURSE: 'Team Purse — All 10 Franchises',
  TEAM_SQUADS: 'Team Squads (Batters / WK / AR / Pace / Spin)',
  TEAM_NEEDS: 'Team Needs & Squad Balance',
  PLAYER_STATS: 'Verified Player Statistics',
  PLAYER_HISTORY: 'Player History & Nationality',
  SETS_POOLS: 'Auction Sets & Pools',
  SOLD_UNSOLD: 'Sold / Unsold / Remaining Players',
  BID_LOG: 'Bid History & Auction Event Log',
  PLAYER_SEARCH: 'Player Database Search',
  PLAYER_COMPARE: 'Player Comparison',
  AUCTION_SETTINGS: 'Auction Rules & Custom Settings',
  AUDIO_CAMERA_SETTINGS: 'Audio & Camera Settings',
  SAVE_RESUME: 'Save & Resume Manager',
  MULTIPLAYER: 'Multiplayer Room Hub',
  AUCTION_SUMMARY: 'Auction Summary & Report',
};

export const MenuPanelModal: React.FC = () => {
  const { activePanel, setActivePanel } = useAuction();

  if (activePanel === 'BIDDING') return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-2 sm:p-6 bg-black/80 backdrop-blur-md">
      <div className="bg-[#060b18] border-2 border-sky-500/35 w-full max-w-5xl max-h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-[#0a1329]">
          <div>
            <h2 className="text-lg sm:text-xl font-display font-extrabold text-white">
              {PANEL_TITLES[activePanel]}
            </h2>
          </div>
          <button
            onClick={() => setActivePanel('BIDDING')}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-black font-extrabold text-xs uppercase transition"
          >
            <X className="w-4 h-4" />
            <span>Back to Bidding</span>
          </button>
        </div>

        {/* Dynamic Functional Panel Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1">
          {activePanel === 'TEAM_PURSE' && <TeamPursePanel />}
          {activePanel === 'TEAM_SQUADS' && <TeamSquadsPanel />}
          {activePanel === 'TEAM_NEEDS' && <TeamNeedsPanel />}
          {activePanel === 'PLAYER_STATS' && <PlayerStatsAndHistoryPanel mode="STATS" />}
          {activePanel === 'PLAYER_HISTORY' && <PlayerStatsAndHistoryPanel mode="HISTORY" />}
          {activePanel === 'SETS_POOLS' && <SetsPoolsAndListsPanel mode="SETS" />}
          {activePanel === 'SOLD_UNSOLD' && <SetsPoolsAndListsPanel mode="SOLD_UNSOLD" />}
          {activePanel === 'BID_LOG' && <SetsPoolsAndListsPanel mode="BID_LOG" />}
          {activePanel === 'PLAYER_SEARCH' && <SearchAndComparePanel mode="SEARCH" />}
          {activePanel === 'PLAYER_COMPARE' && <SearchAndComparePanel mode="COMPARE" />}
          {activePanel === 'AUCTION_SETTINGS' && <SystemSettingsAndMultiplayerPanel mode="AUCTION_SETTINGS" />}
          {activePanel === 'AUDIO_CAMERA_SETTINGS' && <SystemSettingsAndMultiplayerPanel mode="AUDIO_CAMERA" />}
          {activePanel === 'SAVE_RESUME' && <SystemSettingsAndMultiplayerPanel mode="SAVE_RESUME" />}
          {activePanel === 'MULTIPLAYER' && <SystemSettingsAndMultiplayerPanel mode="MULTIPLAYER" />}
          {activePanel === 'AUCTION_SUMMARY' && <SystemSettingsAndMultiplayerPanel mode="SUMMARY" />}
        </div>
      </div>
    </div>
  );
};
