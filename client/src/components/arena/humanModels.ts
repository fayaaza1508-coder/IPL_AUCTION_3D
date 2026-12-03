import * as THREE from 'three';

export interface HumanAppearance {
  skinTone: string;
  hairColor: string;
  suitColor: string;
  shirtColor: string;
  tieColor: string;
  hasBeard: boolean;
  hasGlasses: boolean;
  hairStyle: 'slick' | 'side_part' | 'buzz' | 'wavy';
}

const faceTexCache = new Map<string, THREE.CanvasTexture>();

// Generates a realistic painted face texture with anatomical shading, sclera/iris/pupil eyes,
// eyebrows, nose bridge shading, cheeks, lips, and optional beard/stubble.
export function getRealisticFaceTexture(
  skinTone: string,
  hairColor: string,
  hasBeard: boolean,
  hasGlasses: boolean
): THREE.CanvasTexture {
  const key = `${skinTone}|${hairColor}|${hasBeard}|${hasGlasses}`;
  const cached = faceTexCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Base skin tone with soft radial warmth across cheeks and forehead
  ctx.fillStyle = skinTone;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle facial lighting gradient (forehead highlight, jaw shadow)
  const faceGrad = ctx.createRadialGradient(128, 112, 18, 128, 128, 128);
  faceGrad.addColorStop(0, 'rgba(255,255,255,0.16)');
  faceGrad.addColorStop(0.65, 'rgba(0,0,0,0)');
  faceGrad.addColorStop(1, 'rgba(30,15,10,0.28)');
  ctx.fillStyle = faceGrad;
  ctx.fillRect(0, 0, 256, 256);

  // Natural blush/cheek warmth
  ctx.fillStyle = 'rgba(185, 85, 70, 0.14)';
  ctx.beginPath();
  ctx.ellipse(84, 146, 20, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(172, 146, 20, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Optional beard / jawline stubble
  if (hasBeard) {
    const beardGrad = ctx.createLinearGradient(0, 145, 0, 238);
    beardGrad.addColorStop(0, 'rgba(20, 20, 25, 0.05)');
    beardGrad.addColorStop(0.45, 'rgba(22, 22, 26, 0.55)');
    beardGrad.addColorStop(1, 'rgba(15, 15, 20, 0.78)');
    ctx.fillStyle = beardGrad;
    ctx.beginPath();
    ctx.moveTo(64, 150);
    ctx.quadraticCurveTo(128, 248, 192, 150);
    ctx.lineTo(192, 256);
    ctx.lineTo(64, 256);
    ctx.closePath();
    ctx.fill();

    // Mustache
    ctx.fillStyle = hairColor;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.ellipse(128, 165, 26, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Eye socket soft shadows
  ctx.fillStyle = 'rgba(60, 30, 18, 0.18)';
  ctx.beginPath();
  ctx.ellipse(94, 114, 20, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(162, 114, 20, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Realistic Eyes (Sclera, Dark Iris, Pupil, Catchlight)
  [94, 162].forEach((ex) => {
    // Sclera
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(ex, 114, 13, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Iris
    ctx.fillStyle = '#2d1c12';
    ctx.beginPath();
    ctx.arc(ex, 114, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Pupil
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.arc(ex, 114, 2.7, 0, Math.PI * 2);
    ctx.fill();

    // Specular highlight
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + 1.8, 112.2, 1.3, 0, Math.PI * 2);
    ctx.fill();

    // Upper eyelid line
    ctx.strokeStyle = '#1c120c';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(ex, 113, 13.5, 7.5, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  });

  // Natural Sculpted Eyebrows
  ctx.strokeStyle = hairColor;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(77, 98);
  ctx.quadraticCurveTo(94, 92, 111, 98);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(145, 98);
  ctx.quadraticCurveTo(162, 92, 179, 98);
  ctx.stroke();

  // Optional Executive Eyeglasses
  if (hasGlasses) {
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    ctx.strokeRect(75, 103, 38, 22);
    ctx.strokeRect(143, 103, 38, 22);
    ctx.beginPath();
    ctx.moveTo(113, 112);
    ctx.lineTo(143, 112);
    ctx.stroke();
  }

  // Nose Bridge & Tip Shading
  ctx.fillStyle = 'rgba(85, 42, 24, 0.22)';
  ctx.beginPath();
  ctx.moveTo(124, 114);
  ctx.lineTo(132, 114);
  ctx.lineTo(136, 146);
  ctx.lineTo(120, 146);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(126, 115, 4, 28);

  // Lips & Mouth
  ctx.fillStyle = '#9f574d';
  ctx.beginPath();
  ctx.ellipse(128, 174, 17, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40, 15, 10, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(112, 174);
  ctx.quadraticCurveTo(128, 177, 144, 174);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  faceTexCache.set(key, tex);
  return tex;
}

// Builds a reusable pool of 6 distinct realistic executive manager profiles per table
export const REALISTIC_MANAGER_POOL: HumanAppearance[] = [
  { skinTone: '#e8b48e', hairColor: '#18181b', suitColor: '#0f172a', shirtColor: '#f8fafc', tieColor: '#f59e0b', hasBeard: true, hasGlasses: false, hairStyle: 'slick' },
  { skinTone: '#d49a73', hairColor: '#27272a', suitColor: '#1e293b', shirtColor: '#f1f5f9', tieColor: '#0284c7', hasBeard: false, hasGlasses: true, hairStyle: 'side_part' },
  { skinTone: '#f2cbb0', hairColor: '#64748b', suitColor: '#172554', shirtColor: '#ffffff', tieColor: '#e11d48', hasBeard: false, hasGlasses: true, hairStyle: 'side_part' },
  { skinTone: '#b87b54', hairColor: '#09090b', suitColor: '#18181b', shirtColor: '#f8fafc', tieColor: '#10b981', hasBeard: true, hasGlasses: false, hairStyle: 'buzz' },
  { skinTone: '#eec2a0', hairColor: '#451a03', suitColor: '#312e81', shirtColor: '#ffffff', tieColor: '#f59e0b', hasBeard: false, hasGlasses: false, hairStyle: 'wavy' },
  { skinTone: '#9e633f', hairColor: '#18181b', suitColor: '#0f172a', shirtColor: '#e2e8f0', tieColor: '#38bdf8', hasBeard: true, hasGlasses: true, hairStyle: 'slick' },
];
