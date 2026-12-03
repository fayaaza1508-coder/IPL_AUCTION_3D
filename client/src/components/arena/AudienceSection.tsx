import React, { useMemo } from 'react';
import { getRealisticFaceTexture } from './humanModels';

export const AudienceSection: React.FC = () => {
  const faceTextures = useMemo(
    () => [
      getRealisticFaceTexture('#ecc1a0', '#18181b', false, false),
      getRealisticFaceTexture('#d49a73', '#27272a', true, false),
      getRealisticFaceTexture('#f2cbb0', '#451a03', false, true),
      getRealisticFaceTexture('#b87b54', '#09090b', true, false),
    ],
    []
  );

  const spectators = useMemo(() => {
    const list: { pos: [number, number, number]; rotY: number; shirt: string; faceIdx: number; hair: string }[] = [];
    const shirts = ['#0284c7', '#f59e0b', '#ef4444', '#10b981', '#8b5cf6', '#ec4899', '#1e293b', '#e2e8f0'];
    const hairs = ['#18181b', '#27272a', '#451a03', '#64748b'];

    // Left tiered stadium bleacher stand facing inward (+X toward stage/tables)
    for (let r = 0; r < 5; r++) {
      for (let i = -9; i <= 8; i++) {
        list.push({
          pos: [-18.5 - r * 1.45, 0.9 + r * 0.95, i * 1.85],
          rotY: Math.PI / 2 - 0.25,
          shirt: shirts[(i + r + 20) % shirts.length],
          faceIdx: (i + r + 20) % 4,
          hair: hairs[(i * 2 + r + 10) % hairs.length],
        });
      }
    }

    // Right tiered stadium bleacher stand facing inward (-X toward stage/tables)
    for (let r = 0; r < 5; r++) {
      for (let i = -9; i <= 8; i++) {
        list.push({
          pos: [18.5 + r * 1.45, 0.9 + r * 0.95, i * 1.85],
          rotY: -Math.PI / 2 + 0.25,
          shirt: shirts[(i * 3 + r + 25) % shirts.length],
          faceIdx: (i * 3 + r + 25) % 4,
          hair: hairs[(i + r * 2 + 12) % hairs.length],
        });
      }
    }

    return list;
  }, []);

  return (
    <group>
      {/* Left Bleacher Structure & Glowing Wave LED Front Wall */}
      <group position={[-21.5, 2.2, -1]}>
        <mesh rotation={[0, 0, -0.52]} receiveShadow>
          <boxGeometry args={[9.5, 0.6, 36]} />
          <meshStandardMaterial color="#181c28" roughness={0.7} />
        </mesh>
        <mesh position={[4.2, -1.5, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[35.5, 1.6]} />
          <meshBasicMaterial color="#0284c7" />
        </mesh>
        <mesh position={[4.22, -1.9, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[35.5, 0.25]} />
          <meshBasicMaterial color="#ec4899" />
        </mesh>
        <mesh position={[-3.5, 2.6, 0]}>
          <boxGeometry args={[4.5, 0.25, 36]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.35} metalness={0.4} />
        </mesh>
      </group>

      {/* Right Bleacher Structure & Glowing Wave LED Front Wall */}
      <group position={[21.5, 2.2, -1]}>
        <mesh rotation={[0, 0, 0.52]} receiveShadow>
          <boxGeometry args={[9.5, 0.6, 36]} />
          <meshStandardMaterial color="#181c28" roughness={0.7} />
        </mesh>
        <mesh position={[-4.2, -1.5, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[35.5, 1.6]} />
          <meshBasicMaterial color="#0284c7" />
        </mesh>
        <mesh position={[-4.22, -1.9, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[35.5, 0.25]} />
          <meshBasicMaterial color="#f59e0b" />
        </mesh>
        <mesh position={[3.5, 2.6, 0]}>
          <boxGeometry args={[4.5, 0.25, 36]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.35} metalness={0.4} />
        </mesh>
      </group>

      {/* Realistic Seated Audience (Tailored Shoulders, Collars, Textured Faces & Hair — Silent) */}
      {spectators.map((spec, idx) => (
        <group key={`spec-${idx}`} position={spec.pos} rotation={[0, spec.rotY, 0]}>
          {/* Seat Backrest */}
          <mesh position={[0, 0.3, -0.18]}>
            <boxGeometry args={[0.4, 0.5, 0.08]} />
            <meshStandardMaterial color="#0f172a" roughness={0.7} />
          </mesh>
          {/* Tailored Torso + Shoulders */}
          <mesh position={[0, 0.32, 0]}>
            <cylinderGeometry args={[0.19, 0.15, 0.52, 10]} />
            <meshStandardMaterial color={spec.shirt} roughness={0.55} />
          </mesh>
          <mesh position={[-0.17, 0.49, 0]}>
            <sphereGeometry args={[0.075, 8, 8]} />
            <meshStandardMaterial color={spec.shirt} roughness={0.55} />
          </mesh>
          <mesh position={[0.17, 0.49, 0]}>
            <sphereGeometry args={[0.075, 8, 8]} />
            <meshStandardMaterial color={spec.shirt} roughness={0.55} />
          </mesh>
          {/* Anatomical Head with Painted Face */}
          <group position={[0, 0.72, 0]}>
            <mesh scale={[0.92, 1.06, 0.95]} rotation={[0, -Math.PI / 2, 0]}>
              <sphereGeometry args={[0.12, 12, 12]} />
              <meshStandardMaterial map={faceTextures[spec.faceIdx]} roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.05, -0.015]}>
              <sphereGeometry args={[0.123, 10, 10, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
              <meshStandardMaterial color={spec.hair} roughness={0.85} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
};
