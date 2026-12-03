import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FRANCHISES, TablePosition3D } from '@auction/shared';
import { useAuction } from '../../context/AuctionContext';
import { getRealisticFaceTexture, REALISTIC_MANAGER_POOL } from './humanModels';

interface FranchiseTableProps {
  config: TablePosition3D;
}

// Paints exact SVG franchise logo onto a high-res CanvasTexture for 3D Table Center & Team Flag
function createBrandLogoCanvasTexture(
  logoPath: string,
  abbr: string,
  primary: string,
  secondary: string,
  isFlag: boolean
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = isFlag ? 384 : 512;
  canvas.height = isFlag ? 240 : 512;
  const ctx = canvas.getContext('2d')!;

  const drawBase = () => {
    if (isFlag) {
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, primary);
      grad.addColorStop(1, secondary);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.beginPath();
      ctx.moveTo(0, canvas.height);
      ctx.lineTo(140, 0);
      ctx.lineTo(220, 0);
      ctx.lineTo(80, canvas.height);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6;
      ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);
    } else {
      const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 256);
      grad.addColorStop(0, '#091020');
      grad.addColorStop(0.32, '#091020');
      grad.addColorStop(0.34, '#ffffff');
      grad.addColorStop(0.37, primary);
      grad.addColorStop(0.95, primary);
      grad.addColorStop(1, secondary);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(256, 256, 238, 0, Math.PI * 2);
      ctx.stroke();
    }
  };

  drawBase();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    drawBase();
    if (isFlag) {
      ctx.drawImage(img, 30, 32, 165, 165);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 58px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(abbr, 280, 138);
    } else {
      ctx.drawImage(img, 166, 166, 180, 180);
    }
    tex.needsUpdate = true;
  };
  img.src = logoPath;

  return tex;
}

export const FranchiseTable3D: React.FC<FranchiseTableProps> = ({ config }) => {
  const { state, selectedFranchise } = useAuction();
  const franchiseInfo = FRANCHISES[config.franchiseId];
  const borderLightRef = useRef<THREE.PointLight>(null);

  const armRefs = [
    useRef<THREE.Group>(null),
    useRef<THREE.Group>(null),
    useRef<THREE.Group>(null),
    useRef<THREE.Group>(null),
    useRef<THREE.Group>(null),
    useRef<THREE.Group>(null),
  ];

  const headRefs = [
    useRef<THREE.Group>(null),
    useRef<THREE.Group>(null),
    useRef<THREE.Group>(null),
    useRef<THREE.Group>(null),
    useRef<THREE.Group>(null),
    useRef<THREE.Group>(null),
  ];

  const tableTopTex = useMemo(
    () =>
      createBrandLogoCanvasTexture(
        franchiseInfo.logo,
        config.franchiseId,
        franchiseInfo.primaryColor,
        franchiseInfo.secondaryColor,
        false
      ),
    [config.franchiseId, franchiseInfo]
  );

  const flagTex = useMemo(
    () =>
      createBrandLogoCanvasTexture(
        franchiseInfo.logo,
        config.franchiseId,
        franchiseInfo.primaryColor,
        franchiseInfo.secondaryColor,
        true
      ),
    [config.franchiseId, franchiseInfo]
  );

  // Pre-build realistic painted faces for the 6 managers
  const managerFaces = useMemo(
    () =>
      REALISTIC_MANAGER_POOL.map((p) =>
        getRealisticFaceTexture(p.skinTone, p.hairColor, p.hasBeard, p.hasGlasses)
      ),
    []
  );

  useEffect(() => {
    return () => {
      tableTopTex.dispose();
      flagTex.dispose();
    };
  }, [tableTopTex, flagTex]);

  const isHighestBidder = state?.currentHighestBidder === config.franchiseId;
  const isSelected = selectedFranchise === config.franchiseId;
  const activeHandRaise = state?.activeHandRaiseEvent;
  const isCurrentlyRaisingHand = activeHandRaise?.franchiseId === config.franchiseId;
  const activeCharIndex = (activeHandRaise?.characterIndex ?? 0) % 6;

  useFrame((sceneState) => {
    const time = sceneState.clock.getElapsedTime();

    if (borderLightRef.current) {
      if (isHighestBidder) {
        borderLightRef.current.intensity = 3.2 + Math.sin(time * 4) * 0.5;
      } else if (isSelected) {
        borderLightRef.current.intensity = 2.2;
      } else {
        borderLightRef.current.intensity = 1.65;
      }
    }

    armRefs.forEach((armRef, idx) => {
      if (!armRef.current) return;
      if (isCurrentlyRaisingHand && idx === activeCharIndex) {
        armRef.current.rotation.x = THREE.MathUtils.lerp(armRef.current.rotation.x, -2.35, 0.14);
        armRef.current.rotation.z = THREE.MathUtils.lerp(armRef.current.rotation.z, 0.22, 0.14);
      } else {
        const restX = -0.5 + Math.sin(time * 1.15 + idx * 0.9) * 0.03;
        armRef.current.rotation.x = THREE.MathUtils.lerp(armRef.current.rotation.x, restX, 0.09);
        armRef.current.rotation.z = THREE.MathUtils.lerp(armRef.current.rotation.z, 0.04, 0.09);
      }
    });

    headRefs.forEach((headRef, idx) => {
      if (!headRef.current) return;
      const t = time * 0.6 + idx * 1.15;
      headRef.current.rotation.y = Math.sin(t) * 0.12;
      headRef.current.rotation.x = 0.04 + Math.sin(t * 1.2) * 0.04;
    });
  });

  const seats = config.chairSeats || config.chairPositions.map((pos) => ({ position: pos, rotationY: 0 }));

  return (
    <group position={config.position} rotation={config.rotation}>
      {/* Dedicated Bright Overhead Illumination */}
      <pointLight
        ref={borderLightRef}
        position={[0, 3.4, 0]}
        color="#ffffff"
        distance={9.5}
        intensity={1.65}
      />

      {/* 1. ROUND CIRCULAR FRANCHISE TABLE */}
      <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.38, 0.56, 0.72, 24]} />
        <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.7} />
      </mesh>
      {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((ang, li) => (
        <mesh
          key={`leg-${li}`}
          position={[Math.cos(ang) * 0.82, 0.36, Math.sin(ang) * 0.82]}
          castShadow
        >
          <cylinderGeometry args={[0.045, 0.055, 0.72, 10]} />
          <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}

      <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.32, 1.34, 0.08, 48]} />
        <meshStandardMaterial color="#0f172a" roughness={0.25} metalness={0.7} />
      </mesh>

      {/* Tabletop with Exact Franchise SVG Emblem */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.785, 0]}>
        <circleGeometry args={[1.28, 48]} />
        <meshStandardMaterial map={tableTopTex} roughness={0.28} metalness={0.18} />
      </mesh>

      {/* Glowing LED Perimeter Rim */}
      <mesh position={[0, 0.74, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.34, 0.036, 10, 48]} />
        <meshBasicMaterial
          color={isHighestBidder ? '#ffffff' : isSelected ? '#00d2ff' : franchiseInfo.primaryColor}
        />
      </mesh>

      {/* Sleek Curved Translucent Privacy Screen */}
      <mesh position={[0, 0.65, 0]} rotation={[0, -Math.PI * 0.12, 0]}>
        <cylinderGeometry args={[2.25, 2.25, 1.3, 32, 1, true, -Math.PI * 0.62, Math.PI * 1.24]} />
        <meshStandardMaterial
          color="#1e293b"
          transparent
          opacity={0.48}
          roughness={0.25}
          metalness={0.5}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 1.3, 0]} rotation={[Math.PI / 2, 0, -Math.PI * 0.12]}>
        <torusGeometry args={[2.25, 0.026, 8, 32, Math.PI * 1.24]} />
        <meshBasicMaterial color={isHighestBidder ? '#fbbf24' : franchiseInfo.primaryColor} />
      </mesh>

      {/* Tabletop Laptops & Tablets */}
      {[-0.65, 0, 0.65].map((lx, li) => (
        <group key={`laptop-${li}`} position={[lx, 0.79, 0.35]} rotation={[0, lx * 0.4, 0]}>
          <mesh>
            <boxGeometry args={[0.3, 0.015, 0.2]} />
            <meshStandardMaterial color="#475569" metalness={0.8} />
          </mesh>
          <group position={[0, 0.01, -0.1]} rotation={[-0.45, 0, 0]}>
            <mesh>
              <boxGeometry args={[0.3, 0.18, 0.012]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            <mesh position={[0, 0, 0.008]}>
              <planeGeometry args={[0.27, 0.15]} />
              <meshBasicMaterial color="#0ea5e9" />
            </mesh>
          </group>
        </group>
      ))}

      {/* 2. DEDICATED TEAM FLAG WITH EXACT FRANCHISE LOGO */}
      <group position={[1.55, 0, -0.8]}>
        <mesh position={[0, 0.04, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.2, 0.08, 16]} />
          <meshStandardMaterial color="#1e293b" metalness={0.85} />
        </mesh>
        <mesh position={[0, 1.48, 0]} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 2.9, 12]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.1} />
        </mesh>
        <mesh position={[0, 2.95, 0]}>
          <sphereGeometry args={[0.048, 10, 10]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.15} />
        </mesh>
        <mesh position={[0.52, 2.52, 0]} castShadow>
          <planeGeometry args={[1.0, 0.62]} />
          <meshStandardMaterial map={flagTex} roughness={0.45} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* 3. SIX REALISTIC MANAGEMENT CHARACTERS SEATED AROUND THE CIRCULAR TABLE */}
      {seats.map((seat, cIndex) => {
        const profile = REALISTIC_MANAGER_POOL[cIndex % REALISTIC_MANAGER_POOL.length];
        const faceTex = managerFaces[cIndex % managerFaces.length];

        return (
          <group
            key={`mgr-${config.franchiseId}-${cIndex}`}
            position={seat.position}
            rotation={[0, seat.rotationY, 0]}
          >
            {/* Team-Colored Executive Chair */}
            <group position={[0, 0, 0]}>
              <mesh position={[0, 0.22, 0]} castShadow>
                <cylinderGeometry args={[0.045, 0.18, 0.44, 10]} />
                <meshStandardMaterial color="#0f172a" metalness={0.75} />
              </mesh>
              <mesh position={[0, 0.45, 0]} castShadow>
                <boxGeometry args={[0.42, 0.08, 0.42]} />
                <meshStandardMaterial color={franchiseInfo.primaryColor} roughness={0.5} />
              </mesh>
              <mesh position={[0, 0.8, 0.18]} castShadow>
                <boxGeometry args={[0.4, 0.65, 0.08]} />
                <meshStandardMaterial color={franchiseInfo.primaryColor} roughness={0.5} />
              </mesh>
            </group>

            {/* Seated Anatomical Executive Character (facing -Z toward table center) */}
            <group position={[0, 0.48, 0]}>
              {/* Thighs & Knees */}
              <mesh position={[0, 0.04, -0.14]} castShadow>
                <boxGeometry args={[0.32, 0.11, 0.3]} />
                <meshStandardMaterial color={profile.suitColor} roughness={0.6} />
              </mesh>
              <mesh position={[-0.09, -0.24, -0.26]}>
                <cylinderGeometry args={[0.048, 0.042, 0.44, 8]} />
                <meshStandardMaterial color={profile.suitColor} roughness={0.6} />
              </mesh>
              <mesh position={[0.09, -0.24, -0.26]}>
                <cylinderGeometry args={[0.048, 0.042, 0.44, 8]} />
                <meshStandardMaterial color={profile.suitColor} roughness={0.6} />
              </mesh>

              {/* Tapered Suit Torso + Shoulders */}
              <mesh position={[0, 0.36, 0.02]} castShadow>
                <cylinderGeometry args={[0.2, 0.16, 0.48, 12]} />
                <meshStandardMaterial color={profile.suitColor} roughness={0.5} />
              </mesh>
              <mesh position={[-0.18, 0.54, 0.02]}>
                <sphereGeometry args={[0.072, 10, 10]} />
                <meshStandardMaterial color={profile.suitColor} roughness={0.5} />
              </mesh>
              <mesh position={[0.18, 0.54, 0.02]}>
                <sphereGeometry args={[0.072, 10, 10]} />
                <meshStandardMaterial color={profile.suitColor} roughness={0.5} />
              </mesh>

              {/* Dress Shirt + Franchise Accent Tie facing -Z */}
              <mesh position={[0, 0.42, -0.145]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[0.13, 0.28]} />
                <meshStandardMaterial color={profile.shirtColor} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.4, -0.152]} rotation={[0, Math.PI, 0]}>
                <coneGeometry args={[0.028, 0.2, 4]} />
                <meshStandardMaterial color={franchiseInfo.primaryColor} roughness={0.35} />
              </mesh>

              {/* Neck */}
              <mesh position={[0, 0.61, 0.01]}>
                <cylinderGeometry args={[0.05, 0.058, 0.09, 10]} />
                <meshStandardMaterial color={profile.skinTone} roughness={0.5} />
              </mesh>

              {/* Realistic Anatomical Head with Painted Face Texture (facing -Z) */}
              <group ref={headRefs[cIndex]} position={[0, 0.74, 0.01]}>
                {/* Rotate sphere by +Math.PI/2 so u=0.5 faces -Z cleanly toward table & stage */}
                <mesh scale={[0.92, 1.08, 0.96]} rotation={[0, Math.PI / 2, 0]} castShadow>
                  <sphereGeometry args={[0.118, 18, 18]} />
                  <meshStandardMaterial map={faceTex} roughness={0.55} />
                </mesh>
                {/* Ears */}
                <mesh position={[-0.11, -0.01, 0]}>
                  <sphereGeometry args={[0.024, 8, 8]} />
                  <meshStandardMaterial color={profile.skinTone} roughness={0.55} />
                </mesh>
                <mesh position={[0.11, -0.01, 0]}>
                  <sphereGeometry args={[0.024, 8, 8]} />
                  <meshStandardMaterial color={profile.skinTone} roughness={0.55} />
                </mesh>
                {/* Sculpted Layered Hair */}
                <mesh position={[0, 0.05, 0.018]} scale={[0.98, 0.9, 1.02]}>
                  <sphereGeometry args={[0.122, 14, 14, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
                  <meshStandardMaterial color={profile.hairColor} roughness={0.85} />
                </mesh>
              </group>

              {/* Left Arm */}
              <group position={[-0.2, 0.48, 0]}>
                <mesh position={[0, -0.15, -0.12]} rotation={[-0.7, 0.15, 0]}>
                  <cylinderGeometry args={[0.044, 0.038, 0.32, 8]} />
                  <meshStandardMaterial color={profile.suitColor} roughness={0.55} />
                </mesh>
              </group>

              {/* Right Arm + Team Bidding Paddle */}
              <group ref={armRefs[cIndex]} position={[0.2, 0.48, 0]}>
                <mesh position={[0, -0.15, -0.12]} rotation={[-0.7, -0.15, 0]}>
                  <cylinderGeometry args={[0.044, 0.038, 0.32, 8]} />
                  <meshStandardMaterial color={profile.suitColor} roughness={0.55} />
                </mesh>
                <mesh position={[0, -0.31, -0.24]}>
                  <sphereGeometry args={[0.038, 8, 8]} />
                  <meshStandardMaterial color={profile.skinTone} roughness={0.5} />
                </mesh>

                <group position={[0, -0.31, -0.24]} rotation={[0.55, 0, 0]}>
                  <mesh position={[0, 0.12, 0]}>
                    <cylinderGeometry args={[0.012, 0.012, 0.24, 8]} />
                    <meshStandardMaterial color="#94a3b8" metalness={0.7} />
                  </mesh>
                  <mesh position={[0, 0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.09, 0.09, 0.02, 16]} />
                    <meshStandardMaterial color={franchiseInfo.primaryColor} roughness={0.35} />
                  </mesh>
                </group>
              </group>
            </group>
          </group>
        );
      })}
    </group>
  );
};
