import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useAuction } from '../../context/AuctionContext';
import { generateArenaTableLayout } from '@auction/shared';

export const CinematicCamera: React.FC = () => {
  const { cameraMode, state } = useAuction();
  const { camera } = useThree();
  const targetLookAt = useRef(new THREE.Vector3(0, 1.0, 0.5));

  useFrame((_, delta) => {
    if (cameraMode === 'FREE') return;

    // Elevated Wide-Angle Arena View: Shows ALL 10 tables (Front 3, Middle 4, Back 3 including CSK/PBKS/SRH) + Stage!
    const targetPos = new THREE.Vector3(0, 15.6, 25.5);
    const lookTarget = new THREE.Vector3(0, 0.9, 0.4);

    switch (cameraMode) {
      case 'STAGE':
        targetPos.set(0, 4.4, -2.5);
        lookTarget.set(0, 3.8, -15.5);
        break;

      case 'AUCTIONEER':
        targetPos.set(0, 2.7, -9.8);
        lookTarget.set(0, 2.0, -14.8);
        break;

      case 'SUSPENSE_BIDDER': {
        const highestBidder = state?.currentHighestBidder;
        if (highestBidder) {
          const layout = generateArenaTableLayout('REFERENCE_343');
          const table = layout.find((t) => t.franchiseId === highestBidder);
          if (table) {
            // Smooth controlled shift toward table while keeping stage in sightline
            targetPos.set(table.position[0] * 0.6, 7.2, table.position[2] + 9.5);
            lookTarget.set(table.position[0] * 0.85, 1.1, table.position[2] - 1.5);
          }
        }
        break;
      }

      case 'OVERVIEW':
      default:
        break;
    }

    const alpha = Math.min(1, delta * 1.45);
    camera.position.lerp(targetPos, alpha);
    targetLookAt.current.lerp(lookTarget, alpha);
    camera.lookAt(targetLookAt.current);
  });

  return (
    <>
      {cameraMode === 'FREE' && (
        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          maxPolarAngle={Math.PI / 2.06}
          minDistance={5}
          maxDistance={46}
        />
      )}
    </>
  );
};
