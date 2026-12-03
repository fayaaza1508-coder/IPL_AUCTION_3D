import React, { useMemo, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { ArenaArchitecture } from './ArenaArchitecture';
import { AuctionStage } from './AuctionStage';
import { FranchiseTable3D } from './FranchiseTable3D';
import { AudienceSection } from './AudienceSection';
import { CinematicCamera } from './CinematicCamera';
import { generateArenaTableLayout } from '@auction/shared';

export const AuctionArena: React.FC = () => {
  const tableLayout = useMemo(() => generateArenaTableLayout('REFERENCE_343'), []);

  return (
    <div className="w-full h-full relative select-none bg-[#050914]">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 15.6, 25.5], fov: 48 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
      >
        <color attach="background" args={['#060b18']} />
        <fog attach="fog" args={['#060b18', 42, 90]} />

        <Suspense fallback={null}>
          <ArenaArchitecture />
          <AuctionStage />
          {tableLayout.map((tableConfig) => (
            <FranchiseTable3D key={tableConfig.franchiseId} config={tableConfig} />
          ))}
          <AudienceSection />
          <CinematicCamera />
        </Suspense>
      </Canvas>
    </div>
  );
};
