import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { generateArenaTableLayout, FRANCHISES } from '@auction/shared';

export const ArenaArchitecture: React.FC = () => {
  const roofRing1Ref = useRef<THREE.Mesh>(null);
  const roofRing2Ref = useRef<THREE.Mesh>(null);
  const accentLight1Ref = useRef<THREE.PointLight>(null);
  const accentLight2Ref = useRef<THREE.PointLight>(null);

  const tables = generateArenaTableLayout('REFERENCE_343');

  useFrame((sceneState) => {
    const t = sceneState.clock.getElapsedTime();
    if (roofRing1Ref.current) {
      roofRing1Ref.current.rotation.z = t * 0.07;
    }
    if (roofRing2Ref.current) {
      roofRing2Ref.current.rotation.z = -t * 0.05;
    }
    if (accentLight1Ref.current) {
      const hue = (t * 0.025) % 1;
      accentLight1Ref.current.color.setHSL(0.55 + Math.sin(hue * Math.PI * 2) * 0.14, 0.9, 0.58);
    }
    if (accentLight2Ref.current) {
      const hue = ((t * 0.025) + 0.5) % 1;
      accentLight2Ref.current.color.setHSL(0.84 + Math.sin(hue * Math.PI * 2) * 0.12, 0.9, 0.58);
    }
  });

  return (
    <group>
      {/* 1. Outer Hall Polished Floor (y = -0.22) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.22, 0]} receiveShadow>
        <planeGeometry args={[95, 95]} />
        <meshStandardMaterial color="#0b1122" roughness={0.22} metalness={0.55} />
      </mesh>

      {/* 2. Raised 3-4-3 Table Platform Deck (top surface strictly at y = 0.0) */}
      <mesh position={[0, -0.11, 3.2]} receiveShadow castShadow>
        <boxGeometry args={[32.8, 0.22, 18.2]} />
        <meshStandardMaterial color="#11192f" roughness={0.28} metalness={0.5} />
      </mesh>
      <mesh position={[0, -0.01, 3.2]}>
        <boxGeometry args={[33.0, 0.045, 18.4]} />
        <meshBasicMaterial color="#00d2ff" />
      </mesh>

      {/* 3. Glowing Circular Pads & Connecting Pathways matching Reference Image */}
      {tables.map((t) => {
        const info = FRANCHISES[t.franchiseId];
        const isCenterCluster = ['RR', 'RCB', 'GT', 'PBKS'].includes(t.franchiseId);
        return (
          <group key={`pad-${t.franchiseId}`} position={[t.position[0], 0.006, t.position[2]]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[2.55, 48]} />
              <meshStandardMaterial
                color={isCenterCluster ? '#0f3c8c' : '#1b2b4a'}
                roughness={0.32}
                metalness={0.45}
              />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
              <ringGeometry args={[2.46, 2.58, 48]} />
              <meshBasicMaterial color={isCenterCluster ? '#38bdf8' : info.primaryColor} />
            </mesh>
          </group>
        );
      })}

      {/* Central Royal Blue Connecting Pathway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 3.1]}>
        <planeGeometry args={[10.5, 11.2]} />
        <meshStandardMaterial color="#0b327a" roughness={0.35} metalness={0.4} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 3.1]}>
        <ringGeometry args={[3.2, 3.32, 48]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>

      {/* 4. Mid-Ground VIP Round Tables */}
      {[
        [-11.8, -8.2],
        [-9.2, -9.6],
        [11.8, -8.2],
        [9.2, -9.6],
      ].map(([vx, vz], idx) => (
        <group key={`vip-${idx}`} position={[vx, -0.22, vz]}>
          <mesh position={[0, 0.36, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.3, 0.72, 16]} />
            <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.8, 0.8, 0.06, 24]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.3} metalness={0.2} />
          </mesh>
          {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((ang, ci) => (
            <mesh
              key={`vc-${ci}`}
              position={[Math.cos(ang) * 1.1, 0.35, Math.sin(ang) * 1.1]}
              castShadow
            >
              <cylinderGeometry args={[0.22, 0.2, 0.45, 12]} />
              <meshStandardMaterial color="#64748b" roughness={0.6} />
            </mesh>
          ))}
        </group>
      ))}

      {/* 5. COMPLETE ARCHITECTURAL ARENA ROOF & VOLUMETRIC STADIUM LIGHTS */}
      <group position={[0, 16.5, -1]}>
        <mesh position={[0, 2.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[36, 40, 4.5, 32, 1, true]} />
          <meshStandardMaterial color="#0b1329" roughness={0.5} metalness={0.65} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.6, 0]}>
          <circleGeometry args={[36, 32]} />
          <meshStandardMaterial color="#070d1d" roughness={0.6} metalness={0.5} side={THREE.DoubleSide} />
        </mesh>

        {/* Concentric Glowing Ceiling LED Rings */}
        <mesh ref={roofRing1Ref} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.3, 0]}>
          <torusGeometry args={[18.5, 0.18, 12, 64]} />
          <meshBasicMaterial color="#00d2ff" />
        </mesh>
        <mesh ref={roofRing2Ref} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.9, 0]}>
          <torusGeometry args={[13.2, 0.15, 12, 64]} />
          <meshBasicMaterial color="#a855f7" />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 1.4, 0]}>
          <torusGeometry args={[7.8, 0.14, 12, 48]} />
          <meshBasicMaterial color="#f59e0b" />
        </mesh>

        {/* Radial Roof Truss Ribs & Colorful LED Strips */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const angle = (i * Math.PI) / 4;
          const colors = ['#00d2ff', '#a855f7', '#f59e0b', '#ec4899', '#38bdf8', '#10b981', '#ef4444', '#6366f1'];
          return (
            <group key={`rib-${i}`} rotation={[0, angle, 0]}>
              <mesh position={[0, 1.4, 0]}>
                <boxGeometry args={[0.45, 0.45, 44]} />
                <meshStandardMaterial color="#18223d" metalness={0.8} roughness={0.35} />
              </mesh>
              <mesh position={[0, 1.15, 0]}>
                <boxGeometry args={[0.16, 0.09, 40]} />
                <meshBasicMaterial color={colors[i]} />
              </mesh>
            </group>
          );
        })}

        {/* Suspended Spotlight Pods + Subtle Volumetric Stadium Beams */}
        {[
          { pos: [-11.5, -0.6, -2] as [number, number, number], color: '#00d2ff' },
          { pos: [11.5, -0.6, -2] as [number, number, number], color: '#ec4899' },
          { pos: [-11.5, -0.6, 6.5] as [number, number, number], color: '#f59e0b' },
          { pos: [11.5, -0.6, 6.5] as [number, number, number], color: '#a855f7' },
          { pos: [0, -0.6, -10] as [number, number, number], color: '#38bdf8' },
          { pos: [0, -0.6, 3] as [number, number, number], color: '#ffffff' },
        ].map((pod, idx) => (
          <group key={`pod-${idx}`} position={pod.pos}>
            <mesh>
              <cylinderGeometry args={[0.45, 0.62, 0.5, 16]} />
              <meshStandardMaterial color="#1e293b" metalness={0.8} />
            </mesh>
            <mesh position={[0, -0.26, 0]}>
              <cylinderGeometry args={[0.44, 0.44, 0.06, 16]} />
              <meshBasicMaterial color={pod.color} />
            </mesh>
            {/* Volumetric Atmospheric Beam Cone */}
            <mesh position={[0, -5.8, 0]}>
              <coneGeometry args={[3.4, 11.2, 24, 1, true]} />
              <meshBasicMaterial
                color={pod.color}
                transparent
                opacity={0.055}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* 6. Perimeter Columns & Walls */}
      {[-28, 28].map((x, xi) =>
        [-18, -6, 6, 18].map((z, zi) => (
          <group key={`col-${xi}-${zi}`} position={[x, 7.5, z]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.65, 0.8, 16, 16]} />
              <meshStandardMaterial color="#141e38" roughness={0.4} metalness={0.7} />
            </mesh>
            <mesh position={[x > 0 ? -0.68 : 0.68, 0, 0]}>
              <boxGeometry args={[0.12, 15.2, 0.25]} />
              <meshBasicMaterial color={zi % 2 === 0 ? '#00d2ff' : '#a855f7'} />
            </mesh>
          </group>
        ))
      )}

      <mesh position={[0, 8, -26]}>
        <boxGeometry args={[72, 18, 1]} />
        <meshStandardMaterial color="#070c1a" roughness={0.65} />
      </mesh>
      <mesh position={[-32, 8, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[56, 18, 1]} />
        <meshStandardMaterial color="#090f20" roughness={0.65} />
      </mesh>
      <mesh position={[32, 8, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <boxGeometry args={[56, 18, 1]} />
        <meshStandardMaterial color="#090f20" roughness={0.65} />
      </mesh>

      {/* 7. BALANCED CRICKET-24 GRADE LIGHTING */}
      <hemisphereLight args={['#e0f2fe', '#1e293b', 1.35]} />
      <directionalLight position={[0, 20, 14]} intensity={1.55} color="#ffffff" castShadow />
      <directionalLight position={[-16, 16, 4]} intensity={0.95} color="#bae6fd" />
      <directionalLight position={[16, 16, 4]} intensity={0.95} color="#fef08a" />
      <pointLight ref={accentLight1Ref} position={[-12, 12, 0]} intensity={1.6} distance={42} color="#00d2ff" />
      <pointLight ref={accentLight2Ref} position={[12, 12, 0]} intensity={1.6} distance={42} color="#a855f7" />
      <pointLight position={[0, 11, -11]} intensity={2.2} distance={30} color="#ffffff" />
      <pointLight position={[0, 11, 9]} intensity={1.9} distance={34} color="#f8fafc" />
    </group>
  );
};
