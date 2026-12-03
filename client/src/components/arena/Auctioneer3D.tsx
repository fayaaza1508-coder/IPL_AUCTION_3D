import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAuction } from '../../context/AuctionContext';
import { getRealisticFaceTexture } from './humanModels';

export const Auctioneer3D: React.FC = () => {
  const { state } = useAuction();
  const rightArmRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);

  const status = state?.status || 'WAITING';

  const faceTex = useMemo(
    () => getRealisticFaceTexture('#ecc1a0', '#475569', true, true),
    []
  );

  useFrame((sceneState) => {
    const time = sceneState.clock.getElapsedTime();

    if (bodyRef.current) {
      bodyRef.current.position.y = 0.88 + Math.sin(time * 1.8) * 0.01;
    }

    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(time * 0.55) * 0.2;
      headRef.current.rotation.x = 0.05 + Math.sin(time * 1.1) * 0.04;
    }

    if (leftArmRef.current) {
      if (status === 'BIDDING' || status === 'FINAL_CALL') {
        leftArmRef.current.rotation.x = -0.5 + Math.sin(time * 2.0) * 0.12;
      } else {
        leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, -0.25, 0.1);
      }
    }

    if (rightArmRef.current) {
      if (status === 'SOLD') {
        const strike = Math.sin((time * 5.5) % Math.PI);
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, -1.35 + strike * 0.95, 0.22);
      } else if (status === 'FINAL_CALL') {
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, -1.35 + Math.sin(time * 3) * 0.07, 0.12);
      } else if (status === 'BIDDING') {
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, -0.7 + Math.sin(time * 1.7) * 0.06, 0.1);
      } else {
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, -0.32, 0.1);
      }
    }
  });

  // Note: Three.js SphereGeometry places UV u=0.5 (center of texture) at +X or +Z depending on rotation.
  // Rotating head sphere by -Math.PI/2 on Y places the painted face (u=0.5) cleanly facing +Z toward the tables!
  return (
    <group position={[0, 0, -0.62]}>
      <pointLight position={[0, 2.3, 1.2]} intensity={2.2} distance={6} color="#fff7ed" />

      {/* Tailored Trousers */}
      <mesh position={[-0.13, 0.44, 0]} castShadow>
        <cylinderGeometry args={[0.095, 0.08, 0.88, 12]} />
        <meshStandardMaterial color="#0f172a" roughness={0.6} />
      </mesh>
      <mesh position={[0.13, 0.44, 0]} castShadow>
        <cylinderGeometry args={[0.095, 0.08, 0.88, 12]} />
        <meshStandardMaterial color="#0f172a" roughness={0.6} />
      </mesh>

      <group ref={bodyRef} position={[0, 0.88, 0]}>
        {/* Sculpted Broad Shoulders & Tapered Suit Jacket */}
        <mesh position={[0, 0.42, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.22, 0.68, 16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.12} />
        </mesh>
        {/* Shoulder Pads */}
        <mesh position={[-0.25, 0.68, 0]} castShadow>
          <sphereGeometry args={[0.095, 12, 12]} />
          <meshStandardMaterial color="#0f172a" roughness={0.45} />
        </mesh>
        <mesh position={[0.25, 0.68, 0]} castShadow>
          <sphereGeometry args={[0.095, 12, 12]} />
          <meshStandardMaterial color="#0f172a" roughness={0.45} />
        </mesh>

        {/* Crisp Dress Shirt & Silk Gold Tie facing +Z */}
        <mesh position={[0, 0.52, 0.21]}>
          <planeGeometry args={[0.18, 0.38]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.49, 0.22]}>
          <coneGeometry args={[0.04, 0.26, 4]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.2} metalness={0.6} />
        </mesh>

        {/* Neck */}
        <mesh position={[0, 0.78, 0]}>
          <cylinderGeometry args={[0.068, 0.078, 0.13, 12]} />
          <meshStandardMaterial color="#ecc1a0" roughness={0.5} />
        </mesh>

        {/* Realistic Textured Anatomical Head */}
        <group ref={headRef} position={[0, 0.96, 0]}>
          <mesh scale={[0.92, 1.08, 0.96]} rotation={[0, -Math.PI / 2, 0]} castShadow>
            <sphereGeometry args={[0.165, 24, 24]} />
            <meshStandardMaterial map={faceTex} roughness={0.55} />
          </mesh>
          {/* Ears */}
          <mesh position={[-0.15, -0.01, 0]}>
            <sphereGeometry args={[0.032, 8, 8]} />
            <meshStandardMaterial color="#e0b290" roughness={0.55} />
          </mesh>
          <mesh position={[0.15, -0.01, 0]}>
            <sphereGeometry args={[0.032, 8, 8]} />
            <meshStandardMaterial color="#e0b290" roughness={0.55} />
          </mesh>
          {/* Layered Silver-Charcoal Executive Hair */}
          <mesh position={[0, 0.07, -0.025]} scale={[0.98, 0.9, 1.02]}>
            <sphereGeometry args={[0.168, 18, 18, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            <meshStandardMaterial color="#475569" roughness={0.8} />
          </mesh>
        </group>

        {/* Left Arm */}
        <group ref={leftArmRef} position={[-0.3, 0.64, 0]}>
          <mesh position={[0, -0.22, 0.14]} rotation={[-0.6, 0.15, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.05, 0.46, 10]} />
            <meshStandardMaterial color="#0f172a" roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.39, 0.28]}>
            <sphereGeometry args={[0.048, 10, 10]} />
            <meshStandardMaterial color="#ecc1a0" roughness={0.5} />
          </mesh>
        </group>

        {/* Right Arm + Hammer */}
        <group ref={rightArmRef} position={[0.3, 0.64, 0]}>
          <mesh position={[0, -0.2, 0.05]} castShadow>
            <cylinderGeometry args={[0.065, 0.055, 0.42, 10]} />
            <meshStandardMaterial color="#0f172a" roughness={0.5} />
          </mesh>
          <group position={[0, -0.38, 0.05]}>
            <mesh position={[0, -0.14, 0.16]} rotation={[-0.85, 0, 0]} castShadow>
              <cylinderGeometry args={[0.052, 0.042, 0.36, 10]} />
              <meshStandardMaterial color="#0f172a" roughness={0.5} />
            </mesh>
            <mesh position={[0, -0.24, 0.32]}>
              <sphereGeometry args={[0.048, 10, 10]} />
              <meshStandardMaterial color="#ecc1a0" roughness={0.5} />
            </mesh>
            <group position={[0, -0.22, 0.34]} rotation={[0.45, 0, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.02, 0.025, 0.38, 10]} />
                <meshStandardMaterial color="#78350f" roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.18, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.06, 0.06, 0.2, 14]} />
                <meshStandardMaterial color="#d97706" roughness={0.25} metalness={0.6} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
