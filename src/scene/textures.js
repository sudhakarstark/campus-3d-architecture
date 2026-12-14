import * as THREE from 'three';

/**
 * Procedural Indian Flag texture with 24-spoke Ashoka Chakra
 */
export function createIndianFlagTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 340;
  const ctx = canvas.getContext('2d');

  const bandH = canvas.height / 3;
  // Saffron
  ctx.fillStyle = '#FF9933';
  ctx.fillRect(0, 0, canvas.width, bandH);
  // White
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, bandH, canvas.width, bandH);
  // Green
  ctx.fillStyle = '#138808';
  ctx.fillRect(0, bandH * 2, canvas.width, bandH);

  // Ashoka Chakra
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const r = bandH * 0.42;

  ctx.strokeStyle = '#000080';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#000080';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.16, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 2;
  for (let i = 0; i < 24; i++) {
    const angle = (i * Math.PI * 2) / 24;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Architectural stone/paver tile grid texture
 */
export function createPaverTexture(baseColor = '#cbd5e1', lineColor = '#94a3b8', repeatX = 12, repeatY = 12) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle noise speckles
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }

  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 2;
  const step = 64;
  for (let i = 0; i <= 256; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Campus Road asphalt texture with dashed center line and directional arrows
 */
export function createRoadTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 256, 512);

  // Asphalt grain
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(Math.random() * 256, Math.random() * 512, 2, 2);
  }

  // Edge lines
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(14, 0, 5, 512);
  ctx.fillRect(237, 0, 5, 512);

  // Center dashed line
  ctx.fillStyle = '#facc15';
  for (let y = 16; y < 512; y += 72) {
    ctx.fillRect(124, y, 8, 40);
  }

  // Directional arrows (bidirectional like the sketch!)
  ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
  drawArrow(ctx, 72, 130, true);
  drawArrow(ctx, 184, 380, false);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawArrow(ctx, x, y, up) {
  ctx.save();
  ctx.translate(x, y);
  if (!up) ctx.rotate(Math.PI);
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.lineTo(14, -4);
  ctx.lineTo(5, -4);
  ctx.lineTo(5, 28);
  ctx.lineTo(-5, 28);
  ctx.lineTo(-5, -4);
  ctx.lineTo(-14, -4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Manicured grass texture
 */
export function createGrassTexture(repeatX = 6, repeatY = 6) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#3f7d44';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle mowing stripes
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  for (let x = 0; x < 256; x += 32) {
    if ((x / 32) % 2 === 0) ctx.fillRect(x, 0, 16, 256);
  }

  for (let i = 0; i < 1200; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(134, 239, 172, 0.08)' : 'rgba(20, 83, 45, 0.12)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

