import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FRANCHISES, FRANCHISE_IDS, getCountryFlagEmoji } from '@auction/shared';
import { useAuction } from '../../context/AuctionContext';
import { Auctioneer3D } from './Auctioneer3D';

function drawPlayerScreenCanvas(
  canvas: HTMLCanvasElement,
  playerName: string,
  role: string,
  nationality: string,
  tier: string,
  basePrice: number,
  currentBid: number,
  highestBidder: string | null,
  timer: number,
  status: string,
  accentColor: string,
  loadedPortraitImg: HTMLImageElement | null
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;

  // Bright Cricket 24 style gradient background
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0c3075');
  bg.addColorStop(0.55, '#092256');
  bg.addColorStop(1, '#041232');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Outer glowing border
  ctx.strokeStyle = status === 'SOLD' ? '#10b981' : status === 'UNSOLD' ? '#ef4444' : '#38bdf8';
  ctx.lineWidth = 10;
  ctx.strokeRect(6, 6, w - 12, h - 12);

  // Header strip
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(12, 12, w - 24, 48);
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 23px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`IPL AUCTION • ${tier.toUpperCase()}`, w / 2, 44);

  // Left: Real Verified Player Portrait or Studio Silhouette Card
  const boxX = 30;
  const boxY = 76;
  const boxW = 192;
  const boxH = 212;

  const cardGrad = ctx.createRadialGradient(boxX + boxW / 2, boxY + 60, 10, boxX + boxW / 2, boxY + boxH / 2, 130);
  cardGrad.addColorStop(0, accentColor);
  cardGrad.addColorStop(1, '#0a1633');
  ctx.fillStyle = cardGrad;
  ctx.fillRect(boxX, boxY, boxW, boxH);

  if (loadedPortraitImg && loadedPortraitImg.complete && loadedPortraitImg.naturalWidth > 0) {
    // Draw authentic cropped portrait centered on face
    ctx.save();
    ctx.beginPath();
    ctx.rect(boxX, boxY, boxW, boxH);
    ctx.clip();
    const imgRatio = loadedPortraitImg.naturalWidth / loadedPortraitImg.naturalHeight;
    const boxRatio = boxW / boxH;
    let drawW = boxW;
    let drawH = boxH;
    let drawX = boxX;
    let drawY = boxY;
    if (imgRatio > boxRatio) {
      drawW = boxH * imgRatio;
      drawX = boxX - (drawW - boxW) / 2;
    } else {
      drawH = boxW / imgRatio;
      drawY = boxY; // anchor near top so face isn't clipped
    }
    ctx.drawImage(loadedPortraitImg, drawX, drawY, drawW, drawH);
    ctx.restore();
  } else {
    // Clean Studio Silhouette Fallback
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.arc(boxX + boxW / 2, boxY + 78, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(boxX + 25, boxY + boxH);
    ctx.quadraticCurveTo(boxX + boxW / 2, boxY + 125, boxX + boxW - 25, boxY + boxH);
    ctx.fill();

    const initials = playerName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('');
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 54px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(initials, boxX + boxW / 2, boxY + 115);
  }

  // Country flag ribbon across bottom of portrait box
  ctx.fillStyle = 'rgba(0,0,0,0.72)';
  ctx.fillRect(boxX, boxY + boxH - 34, boxW, 34);
  ctx.font = 'bold 18px sans-serif';
  ctx.fillStyle = '#bae6fd';
  ctx.textAlign = 'center';
  ctx.fillText(`${getCountryFlagEmoji(nationality)} ${nationality.toUpperCase()}`, boxX + boxW / 2, boxY + boxH - 11);

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  // Right: Bold Player Details & Bid Amount
  const rightX = 246;
  ctx.textAlign = 'left';

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 38px sans-serif';
  ctx.fillText(playerName.toUpperCase().slice(0, 18), rightX, 120);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 23px sans-serif';
  ctx.fillText(role.toUpperCase(), rightX, 158);

  // Current Bid Highlight Plate (INR X.XX CR)
  ctx.fillStyle = status === 'SOLD' ? '#065f46' : status === 'UNSOLD' ? '#7f1d1d' : '#0284c7';
  ctx.fillRect(rightX, 178, w - rightX - 30, 88);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.strokeRect(rightX, 178, w - rightX - 30, 88);

  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(
    status === 'SOLD'
      ? `SOLD TO ${highestBidder || ''}`
      : status === 'UNSOLD'
      ? 'PLAYER UNSOLD'
      : `CURRENT BID • ${highestBidder ? highestBidder : 'BASE PRICE'}`,
    rightX + 16,
    205
  );

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText(`INR ${currentBid.toFixed(2)} CR`, rightX + 16, 252);

  // Bottom bar: Base price + Timer
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(12, h - 54, w - 24, 42);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`BASE: ₹${basePrice.toFixed(2)} Cr`, 30, h - 26);

  ctx.textAlign = 'right';
  ctx.fillStyle = timer <= 5 ? '#f87171' : '#38bdf8';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(
    status === 'SOLD' ? 'SOLD!' : status === 'UNSOLD' ? 'UNSOLD' : `TIME: ${timer}s`,
    w - 30,
    h - 25
  );
}

// Loads each franchise SVG onto a circular medallion texture for the central hub
function useFranchiseHubTextures() {
  return useMemo(() => {
    const map: Record<string, THREE.CanvasTexture> = {};
    FRANCHISE_IDS.forEach((id) => {
      const info = FRANCHISES[id];
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = info.primaryColor;
      ctx.beginPath();
      ctx.arc(64, 64, 62, 0, Math.PI * 2);
      ctx.fill();
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        ctx.clearRect(0, 0, 128, 128);
        ctx.drawImage(img, 0, 0, 128, 128);
        tex.needsUpdate = true;
      };
      img.src = info.logo;
      map[id] = tex;
    });
    return map;
  }, []);
}

export const AuctionStage: React.FC = () => {
  const { state } = useAuction();
  const screenGlowRef = useRef<THREE.PointLight>(null);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);

  const player = state?.currentPlayer;
  const currentBid = state?.currentBidAmountCrores || 0;
  const highestBidder = state?.currentHighestBidder || null;
  const timer = state?.timerSeconds ?? 15;
  const status = state?.status || 'WAITING';

  const hubTextures = useFranchiseHubTextures();

  // Fetch verified player face for the 4 giant stage LED screens whenever currentPlayer changes
  useEffect(() => {
    if (!player?.id) {
      setLoadedImg(null);
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!cancelled) setLoadedImg(img);
    };
    img.onerror = () => {
      if (!cancelled) setLoadedImg(null);
    };
    img.src = `/api/portrait/${player.id}`;
    return () => {
      cancelled = true;
    };
  }, [player?.id]);

  const screenCanvas = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 640;
    c.height = 360;
    return c;
  }, []);

  const screenTexture = useMemo(() => {
    const tex = new THREE.CanvasTexture(screenCanvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [screenCanvas]);

  useEffect(() => {
    const accent = highestBidder
      ? FRANCHISES[highestBidder].primaryColor
      : player?.previousFranchise
      ? FRANCHISES[player.previousFranchise].primaryColor
      : '#0284c7';

    drawPlayerScreenCanvas(
      screenCanvas,
      player?.name || 'IPL AUCTION',
      player?.role || 'MEGA AUCTION',
      player?.nationality || 'India',
      player?.tier || 'Marquee',
      player?.basePriceCrores ?? 2.0,
      currentBid,
      highestBidder,
      timer,
      status,
      accent,
      loadedImg
    );
    screenTexture.needsUpdate = true;
  }, [player, currentBid, highestBidder, timer, status, loadedImg, screenCanvas, screenTexture]);

  useFrame((sceneState) => {
    if (screenGlowRef.current) {
      const t = sceneState.clock.getElapsedTime();
      screenGlowRef.current.intensity = 2.2 + Math.sin(t * 2.4) * 0.35;
    }
  });

  // 4 Angled Side LED Screens (2 Left, 2 Right)
  const ledScreens: { pos: [number, number, number]; rot: [number, number, number] }[] = [
    { pos: [-10.6, 4.4, -12.8], rot: [0, 0.28, 0] },
    { pos: [-6.2, 4.6, -14.7], rot: [0, 0.14, 0] },
    { pos: [6.2, 4.6, -14.7], rot: [0, -0.14, 0] },
    { pos: [10.6, 4.4, -12.8], rot: [0, -0.28, 0] },
  ];

  return (
    <group position={[0, 0, 0]}>
      <group position={[0, 0, -15.2]}>
        {/* Step 1 */}
        <mesh position={[0, 0.12, 0.6]} receiveShadow>
          <cylinderGeometry args={[10.5, 11.0, 0.24, 48]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.24, 0.6]}>
          <cylinderGeometry args={[10.52, 10.52, 0.04, 48]} />
          <meshBasicMaterial color="#00d2ff" />
        </mesh>

        {/* Step 2 */}
        <mesh position={[0, 0.36, 0.3]} receiveShadow>
          <cylinderGeometry args={[9.4, 9.8, 0.24, 48]} />
          <meshStandardMaterial color="#111c36" roughness={0.3} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.48, 0.3]}>
          <cylinderGeometry args={[9.42, 9.42, 0.04, 48]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>

        {/* Main Stage Floor */}
        <mesh position={[0, 0.6, 0]} receiveShadow>
          <cylinderGeometry args={[8.2, 8.6, 0.24, 48]} />
          <meshStandardMaterial color="#0b1530" roughness={0.25} metalness={0.65} />
        </mesh>
        <mesh position={[0, 0.72, 0]}>
          <cylinderGeometry args={[8.22, 8.22, 0.04, 48]} />
          <meshBasicMaterial color="#00d2ff" />
        </mesh>

        {/* Panoramic Curved Backdrop Wall */}
        <mesh position={[0, 4.5, -4.4]}>
          <boxGeometry args={[26.5, 8.4, 0.5]} />
          <meshStandardMaterial color="#040919" roughness={0.45} metalness={0.5} />
        </mesh>
        <mesh position={[0, 4.5, -4.12]}>
          <planeGeometry args={[11.4, 7.8]} />
          <meshBasicMaterial color="#072e70" />
        </mesh>
        <mesh position={[-5.8, 4.5, -4.1]}>
          <planeGeometry args={[0.26, 7.8]} />
          <meshBasicMaterial color="#00d2ff" />
        </mesh>
        <mesh position={[5.8, 4.5, -4.1]}>
          <planeGeometry args={[0.26, 7.8]} />
          <meshBasicMaterial color="#00d2ff" />
        </mesh>

        {/* Central Circular IPL Medallion Hub + 10 Exact Franchise Logo Rings */}
        <group position={[0, 4.7, -4.02]}>
          <mesh>
            <circleGeometry args={[2.2, 48]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <ringGeometry args={[2.0, 2.28, 48]} />
            <meshBasicMaterial color="#00d2ff" />
          </mesh>
          <mesh position={[0, 0, 0.03]}>
            <circleGeometry args={[1.6, 48]} />
            <meshBasicMaterial color="#0a2463" />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <ringGeometry args={[1.38, 1.54, 48]} />
            <meshBasicMaterial color="#f59e0b" />
          </mesh>

          {FRANCHISE_IDS.map((id, i) => {
            const angle = (i / 10) * Math.PI * 2;
            const r = 3.05;
            return (
              <mesh key={`hub-logo-${id}`} position={[Math.cos(angle) * r, Math.sin(angle) * r, 0.04]}>
                <circleGeometry args={[0.42, 24]} />
                <meshBasicMaterial map={hubTextures[id]} toneMapped={false} />
              </mesh>
            );
          })}
        </group>

        {/* Podium & Realistic 3D Auctioneer */}
        <group position={[0, 0.72, 1.2]}>
          <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.6, 1.24, 0.9]} />
            <meshStandardMaterial color="#0f172a" roughness={0.25} metalness={0.7} />
          </mesh>
          <mesh position={[0, 1.25, 0]}>
            <boxGeometry args={[1.7, 0.06, 0.98]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
          <mesh position={[0, 0.65, 0.46]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 0.04, 24]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.2} metalness={0.8} />
          </mesh>
          <mesh position={[0.32, 1.42, 0.15]} rotation={[-0.3, 0, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.34, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} />
          </mesh>

          <Auctioneer3D />
        </group>

        {/* Coordinator Desks */}
        {[-3.4, 3.4].map((dx, di) => (
          <group key={`stage-desk-${di}`} position={[dx, 0.72, 0.6]}>
            <mesh position={[0, 0.45, 0]} castShadow>
              <boxGeometry args={[2.2, 0.9, 0.75]} />
              <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.5} />
            </mesh>
            <mesh position={[0, 0.91, 0]}>
              <boxGeometry args={[2.25, 0.05, 0.8]} />
              <meshBasicMaterial color="#38bdf8" />
            </mesh>
          </group>
        ))}

        <pointLight ref={screenGlowRef} position={[0, 4.5, 2.5]} color="#38bdf8" distance={24} intensity={2.2} />
      </group>

      {/* 4 Angled Giant LED Player Screens */}
      {ledScreens.map((scr, idx) => (
        <group key={`led-screen-${idx}`} position={scr.pos} rotation={scr.rot}>
          <mesh>
            <boxGeometry args={[4.2, 2.5, 0.18]} />
            <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0, 0.095]}>
            <planeGeometry args={[4.05, 2.35]} />
            <meshBasicMaterial color="#00d2ff" />
          </mesh>
          <mesh position={[0, 0, 0.11]}>
            <planeGeometry args={[3.9, 2.22]} />
            <meshBasicMaterial map={screenTexture} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
