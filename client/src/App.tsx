import React, { useState } from 'react';
import { AuctionProvider } from './context/AuctionContext';
import { AuctionArena } from './components/arena/AuctionArena';
import { BroadcastOverlay } from './components/hud/BroadcastOverlay';
import { VerticalTeamSidebar } from './components/hud/VerticalTeamSidebar';
import { BiddingControls } from './components/hud/BiddingControls';
import { SoldOverlay } from './components/hud/SoldOverlay';
import { HamburgerMenu } from './components/hud/HamburgerMenu';
import { MenuPanelModal } from './components/hud/MenuPanelModal';
import { MultiplayerLobbyModal } from './components/hud/MultiplayerLobbyModal';

export const AuctionAppContent: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#050914] text-white">
      {/* 1. 3D AUCTION VENUE CANVAS (Exact 3-4-3 Arena, Roof, Lights, Stage, 60 Managers) */}
      <div className="absolute inset-0 z-0">
        <AuctionArena />
      </div>

      {/* 2. TOP BAR + TOP-RIGHT PLAYER CARD */}
      <BroadcastOverlay onOpenMenu={() => setIsMenuOpen(true)} />

      {/* 3. VERTICAL TEAM SIDEBAR (All 10 Franchises on left, Locked on Game Start) */}
      <VerticalTeamSidebar />

      {/* 4. ULTRA-SLIM BOTTOM BIDDING BAR (Keeps ALL 10 Arena Tables Visible!) */}
      <div className="pointer-events-none fixed bottom-2 left-0 right-0 z-20 flex justify-center px-2 sm:px-4">
        <div className="w-full max-w-3xl">
          <BiddingControls />
        </div>
      </div>

      {/* 5. MULTIPLAYER PRE-GAME LOBBY & INVITE SYSTEM */}
      <MultiplayerLobbyModal />

      {/* 6. CINEMATIC SOLD / UNSOLD PRESENTATION OVERLAY */}
      <SoldOverlay />

      {/* 7. HAMBURGER NAVIGATION DRAWER & ALL SEPARATE PANELS */}
      <HamburgerMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
      <MenuPanelModal />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuctionProvider>
      <AuctionAppContent />
    </AuctionProvider>
  );
};

export default App;
