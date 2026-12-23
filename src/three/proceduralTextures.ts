import * as THREE from 'three';

function createWoodCanvas(baseHex: string, grainHex: string, streakAlpha = 0.22): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 160; i += 1) {
    const x = (i / 160) * 512;
    const width = 1 + Math.sin(i * 1.7) * 2.2;
    ctx.fillStyle = grainHex;
    ctx.globalAlpha = streakAlpha * (0.4 + 0.6 * Math.abs(Math.sin(i * 0.43)));
    ctx.beginPath();
    ctx.moveTo(x, 0);
    for (let y = 0; y <= 512; y += 32) {
      const sway = Math.sin(y * 0.015 + i * 0.6) * 4;
      ctx.lineTo(x + sway, y);
    }
    ctx.lineTo(x + width, 512);
    ctx.lineTo(x + width, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  return canvas;
}

function createLinenCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#D8CEBE';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(130, 114, 96, 0.2)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 256; i += 4) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  return canvas;
}

function createStoneFloorCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#2B221B';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle tile joints and warm mottling
  ctx.fillStyle = 'rgba(255, 224, 190, 0.04)';
  for (let i = 0; i < 400; i += 1) {
    const x = (i * 73) % 512;
    const y = (i * 137) % 512;
    const r = 6 + (i % 14);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(18, 12, 8, 0.65)';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, 256, 256);
  ctx.strokeRect(256, 0, 256, 256);
  ctx.strokeRect(0, 256, 256, 256);
  ctx.strokeRect(256, 256, 256, 256);
  return canvas;
}

export interface ShowroomTextures {
  teak: THREE.CanvasTexture;
  walnut: THREE.CanvasTexture;
  oak: THREE.CanvasTexture;
  linen: THREE.CanvasTexture;
  stone: THREE.CanvasTexture;
  dispose: () => void;
}

export function createShowroomTextures(maxAnisotropy: number): ShowroomTextures {
  const make = (canvas: HTMLCanvasElement, rx = 1, ry = 1) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    tex.anisotropy = Math.min(8, maxAnisotropy || 1);
    return tex;
  };

  const teak = make(createWoodCanvas('#8A5228', '#4A2810', 0.28), 1, 2);
  const walnut = make(createWoodCanvas('#432615', '#1F1007', 0.32), 2, 1);
  const oak = make(createWoodCanvas('#A47548', '#6B4624', 0.22), 1, 2);
  const linen = make(createLinenCanvas(), 3, 2);
  const stone = make(createStoneFloorCanvas(), 8, 12);

  return {
    teak,
    walnut,
    oak,
    linen,
    stone,
    dispose: () => {
      teak.dispose();
      walnut.dispose();
      oak.dispose();
      linen.dispose();
      stone.dispose();
    },
  };
}
