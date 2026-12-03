import React from 'react';
import { useAuction, ActiveMenuPanel } from '../../context/AuctionContext';
import {
  X,
  Gavel,
  Wallet,
  Users,
  BarChart3,
  History,
  Layers,
  CheckCircle2,
  ScrollText,
  Target,
  Search,
  Scale,
  Settings,
  Volume2,
  Save,
  Globe,
  Trophy,
} from 'lucide-react';

interface HamburgerMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const MENU_ITEMS: { id: ActiveMenuPanel; label: string; icon: React.ComponentType<{ className?: string }>; group: string }[] = [
  { id: 'BIDDING', label: 'Live Bidding Arena', icon: Gavel, group: 'Auction' },
  { id: 'TEAM_PURSE', label: 'Team Purse (10 Teams)', icon: Wallet, group: 'Franchises' },
  { id: 'TEAM_SQUADS', label: 'Team Squads & Roles', icon: Users, group: 'Franchises' },
  { id: 'TEAM_NEEDS', label: 'Team Needs & Balance', icon: Target, group: 'Franchises' },
  { id: 'PLAYER_STATS', label: 'Player Stats', icon: BarChart3, group: 'Players' },
  { id: 'PLAYER_HISTORY', label: 'Player History & Nationality', icon: History, group: 'Players' },
  { id: 'SETS_POOLS', label: 'Sets & Pools', icon: Layers, group: 'Players' },
  { id: 'SOLD_UNSOLD', label: 'Sold / Unsold / Remaining', icon: CheckCircle2, group: 'Players' },
  { id: 'PLAYER_SEARCH', label: 'Player Search', icon: Search, group: 'Players' },
  { id: 'PLAYER_COMPARE', label: 'Player Comparison', icon: Scale, group: 'Players' },
  { id: 'BID_LOG', label: 'Bid History & Event Log', icon: ScrollText, group: 'Records' },
  { id: 'AUCTION_SUMMARY', label: 'Auction Summary', icon: Trophy, group: 'Records' },
  { id: 'MULTIPLAYER', label: 'Multiplayer Rooms', icon: Globe, group: 'System' },
  { id: 'SAVE_RESUME', label: 'Save & Resume Manager', icon: Save, group: 'System' },
  { id: 'AUCTION_SETTINGS', label: 'Auction Rules & Settings', icon: Settings, group: 'System' },
  { id: 'AUDIO_CAMERA_SETTINGS', label: 'Audio & Camera Settings', icon: Volume2, group: 'System' },
];

export const HamburgerMenu: React.FC<HamburgerMenuProps> = ({ isOpen, onClose }) => {
  const { activePanel, setActivePanel } = useAuction();

  if (!isOpen) return null;

  const handleSelect = (id: ActiveMenuPanel) => {
    setActivePanel(id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      {/* Drawer */}
      <div className="relative z-10 w-72 sm:w-80 bg-[#070d1e] border-r border-sky-500/30 h-full flex flex-col shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-white/10 bg-[#0b1530]">
          <div>
            <h2 className="text-base font-display font-extrabold text-white tracking-wider">
              AUCTION CONTROL
            </h2>
            <p className="text-[11px] font-bold text-sky-400">Select Panel or Setting</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white transition"
            aria-label="Close Menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePanel === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-left transition font-bold text-sm ${
                  isActive
                    ? 'bg-sky-500 text-black shadow-lg'
                    : 'text-gray-200 hover:bg-white/10'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-black' : 'text-sky-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
