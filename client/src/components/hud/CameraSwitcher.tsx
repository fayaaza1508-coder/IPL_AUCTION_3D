import React from 'react';
import { useAuction, CameraMode } from '../../context/AuctionContext';
import { Camera, Video, UserCheck, Compass } from 'lucide-react';

export const CameraSwitcher: React.FC = () => {
  const { cameraMode, setCameraMode } = useAuction();

  const modes: { id: CameraMode; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'OVERVIEW', label: 'Arena', icon: Video },
    { id: 'STAGE', label: 'Stage', icon: Camera },
    { id: 'AUCTIONEER', label: 'Auctioneer', icon: UserCheck },
    { id: 'FREE', label: 'Orbit', icon: Compass },
  ];

  return (
    <div className="flex items-center space-x-1 bg-[#070d1e]/95 backdrop-blur-md p-1 rounded-xl border border-white/15 shadow-lg">
      {modes.map((m) => {
        const Icon = m.icon;
        const isActive = cameraMode === m.id || (m.id === 'OVERVIEW' && cameraMode === 'SUSPENSE_BIDDER');
        return (
          <button
            key={m.id}
            onClick={() => setCameraMode(m.id)}
            className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${
              isActive
                ? 'bg-sky-400 text-black shadow'
                : 'text-gray-200 hover:bg-white/10'
            }`}
            title={m.label}
          >
            <Icon className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{m.label}</span>
          </button>
        );
      })}
    </div>
  );
};
