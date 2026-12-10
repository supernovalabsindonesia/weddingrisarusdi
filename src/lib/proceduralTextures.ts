'use client';

import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function toTexture(
  canvas: HTMLCanvasElement,
  opts?: {
    repeatX?: number;
    repeatY?: number;
    srgb?: boolean;
    clamp?: boolean;
  }
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = opts?.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  if (opts?.clamp) {
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
  } else {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  if (opts?.repeatX || opts?.repeatY) {
    tex.repeat.set(opts.repeatX ?? 1, opts.repeatY ?? 1);
  }
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 1024px Multi-pane Japanese Kumiko Shoji + Koshita kickboard + subtle interior depth silhouettes.
 */
export function createShojiEmissiveTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 1024);

  // Rich warm incandescent lantern light falloff inside the room
  const grad = ctx.createRadialGradient(512, 430, 50, 512, 480, 680);
  grad.addColorStop(0.0, '#FFF5D6');
  grad.addColorStop(0.28, '#FFD479');
  grad.addColorStop(0.62, '#FF8F2B');
  grad.addColorStop(0.88, '#9A340E');
  grad.addColorStop(1.0, '#4E1706');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle interior depth silhouette (distant room pillar, transom & bonsai shadow behind paper)
  ctx.fillStyle = 'rgba(42, 14, 6, 0.24)';
  ctx.fillRect(210, 80, 42, 760);
  ctx.fillRect(770, 80, 42, 760);
  ctx.fillRect(0, 165, 1024, 28);
  ctx.beginPath();
  ctx.ellipse(360, 690, 95, 42, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Mulberry washi paper fibers
  ctx.strokeStyle = 'rgba(255, 248, 224, 0.12)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 420; i++) {
    const x = (i * 139) % 1024;
    const y = (i * 257) % 1024;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + ((i % 9) - 4) * 10, y + ((i % 7) - 3) * 10);
    ctx.stroke();
  }

  // Lower 22% solid wooden Koshita kickboard panel
  const koshitaY = Math.round(1024 * 0.78);
  const koshitaGrad = ctx.createLinearGradient(0, koshitaY, 0, 1024);
  koshitaGrad.addColorStop(0, '#25150F');
  koshitaGrad.addColorStop(1, '#140B08');
  ctx.fillStyle = koshitaGrad;
  ctx.fillRect(0, koshitaY, 1024, 1024 - koshitaY);

  // Vertical wood plank grooves on Koshita
  ctx.fillStyle = 'rgba(10, 5, 3, 0.55)';
  for (let x = 64; x < 1024; x += 64) {
    ctx.fillRect(x, koshitaY, 4, 1024 - koshitaY);
  }

  // Double sliding door center meeting stile + outer thick hinoki stiles
  ctx.fillStyle = '#190F0B';
  ctx.fillRect(0, 0, 38, 1024);
  ctx.fillRect(986, 0, 38, 1024);
  ctx.fillRect(0, 0, 1024, 38);
  ctx.fillRect(0, koshitaY - 22, 1024, 26);
  ctx.fillRect(0, 990, 1024, 34);
  ctx.fillRect(496, 0, 32, 1024);

  // Fine inner Kumiko muntin lattice (4 columns per leaf x 8 rows)
  ctx.fillStyle = '#221510';
  const leafWidth = 458;
  for (const offset of [38, 528]) {
    for (let c = 1; c < 4; c++) {
      ctx.fillRect(offset + (leafWidth / 4) * c - 4, 38, 8, koshitaY - 60);
    }
    for (let r = 1; r < 7; r++) {
      ctx.fillRect(offset, 38 + ((koshitaY - 60) / 7) * r - 3, leafWidth, 6);
    }
  }

  return toTexture(canvas, { clamp: true });
}

/**
 * Woven Japanese igusa rush tatami mat texture with gold-on-indigo brocade heri borders.
 */
export function createTatamiTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#473D2B';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven rush grain
  for (let y = 0; y < 512; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(196, 168, 110, 0.16)' : 'rgba(20, 14, 10, 0.24)';
    ctx.fillRect(0, y, 512, 1.5);
  }
  for (let x = 0; x < 512; x += 64) {
    ctx.fillStyle = 'rgba(22, 16, 12, 0.18)';
    ctx.fillRect(x, 0, 2, 512);
  }

  // Traditional indigo-black heri cloth edges with subtle gold diamond brocade
  ctx.fillStyle = '#14111D';
  ctx.fillRect(0, 0, 512, 30);
  ctx.fillRect(0, 482, 512, 30);
  ctx.fillStyle = 'rgba(212, 164, 58, 0.34)';
  for (let x = 8; x < 512; x += 24) {
    ctx.fillRect(x, 12, 6, 6);
    ctx.fillRect(x, 494, 6, 6);
  }
  ctx.fillRect(0, 30, 512, 2);
  ctx.fillRect(0, 480, 512, 2);

  return toTexture(canvas, { repeatX: 2, repeatY: 2 });
}

/**
 * Rich lacquered dark Japanese cedar (hinoki) plank texture for beams, pillars, and stairs.
 */
export function createDarkWoodTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#261712';
  ctx.fillRect(0, 0, 512, 512);

  for (let x = 0; x < 512; x += 4) {
    const shade = (Math.sin(x * 0.27) + 1) * 0.5;
    ctx.fillStyle =
      shade > 0.5
        ? `rgba(74, 44, 30, ${0.18 + shade * 0.18})`
        : `rgba(10, 5, 3, ${0.22 + (1 - shade) * 0.2})`;
    ctx.fillRect(x, 0, 2, 512);
  }

  // Plank joinery seams
  ctx.fillStyle = 'rgba(8, 4, 2, 0.6)';
  for (let x = 128; x < 512; x += 128) {
    ctx.fillRect(x, 0, 3, 512);
  }
  ctx.fillRect(0, 256, 512, 2);

  return toTexture(canvas, { repeatX: 1, repeatY: 2 });
}

/**
 * Matching grayscale bump map for wood plank specular relief.
 */
export function createWoodBumpTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 512, 512);

  for (let x = 0; x < 512; x += 3) {
    const v = Math.round(115 + Math.sin(x * 0.35) * 30 + Math.cos(x * 0.9) * 14);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, 0, 2, 512);
  }
  ctx.fillStyle = '#202020';
  for (let x = 128; x < 512; x += 128) {
    ctx.fillRect(x, 0, 3, 512);
  }
  ctx.fillRect(0, 256, 512, 2);

  return toTexture(canvas, { repeatX: 1, repeatY: 2, srgb: false });
}

/**
 * Seamless Ukiyo-e / Ufotable Water Breathing ribbon texture (horizontal tileable).
 */
export function createUkiyoeWaterTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 256);
  ctx.clearRect(0, 0, 1024, 256);

  const bandGrad = ctx.createLinearGradient(0, 0, 0, 256);
  bandGrad.addColorStop(0.0, 'rgba(29, 122, 252, 0)');
  bandGrad.addColorStop(0.16, 'rgba(15, 41, 74, 0.78)');
  bandGrad.addColorStop(0.5, 'rgba(29, 122, 252, 0.96)');
  bandGrad.addColorStop(0.84, 'rgba(124, 232, 255, 0.82)');
  bandGrad.addColorStop(1.0, 'rgba(124, 232, 255, 0)');
  ctx.fillStyle = bandGrad;
  ctx.fillRect(0, 0, 1024, 256);

  for (let lane = 0; lane < 7; lane++) {
    const baseY = 44 + lane * 26;
    ctx.beginPath();
    for (let x = 0; x <= 1024; x += 8) {
      const y =
        baseY +
        Math.sin((x / 1024) * Math.PI * 6 + lane * 0.9) * 14 +
        Math.cos((x / 1024) * Math.PI * 12 - lane) * 5;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle =
      lane % 2 === 0 ? 'rgba(255, 255, 255, 0.94)' : 'rgba(124, 232, 255, 0.88)';
    ctx.lineWidth = lane === 3 ? 6 : 3;
    ctx.stroke();
  }

  for (let i = 0; i < 16; i++) {
    const cx = (i / 16) * 1024 + 32;
    const cy = 128 + Math.sin(i * 1.3) * 42;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(cx, cy, 16 + (i % 3) * 5, 0.2, Math.PI * 1.45);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx + 18, cy - 10, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let lane = 0; lane < 3; lane++) {
    const baseY = 74 + lane * 48;
    ctx.beginPath();
    for (let x = 0; x <= 1024; x += 10) {
      const y = baseY + Math.sin((x / 1024) * Math.PI * 6 + lane) * 12;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(8, 22, 48, 0.6)';
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }

  return toTexture(canvas, { repeatX: 2, repeatY: 1 });
}

/**
 * Shinobu Kocho butterfly wing texture (left/right mirror friendly).
 */
export function createButterflyWingTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);

  const drawWing = (isRight: boolean) => {
    ctx.save();
    ctx.translate(128, 128);
    if (!isRight) ctx.scale(-1, 1);

    const wingGrad = ctx.createLinearGradient(0, -100, 115, 20);
    wingGrad.addColorStop(0, 'rgba(255, 252, 255, 0.96)');
    wingGrad.addColorStop(0.55, 'rgba(216, 194, 255, 0.94)');
    wingGrad.addColorStop(0.82, 'rgba(168, 230, 207, 0.92)');
    wingGrad.addColorStop(1, 'rgba(155, 114, 207, 0.95)');

    ctx.fillStyle = wingGrad;
    ctx.beginPath();
    ctx.moveTo(2, -12);
    ctx.bezierCurveTo(38, -108, 118, -112, 116, -26);
    ctx.bezierCurveTo(114, 8, 56, 24, 4, 10);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(42, 20, 66, 0.85)';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = wingGrad;
    ctx.beginPath();
    ctx.moveTo(3, 8);
    ctx.bezierCurveTo(68, 18, 104, 72, 68, 106);
    ctx.bezierCurveTo(36, 120, 10, 74, 2, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#F3A6C8';
    ctx.beginPath();
    ctx.arc(82, -48, 9, 0, Math.PI * 2);
    ctx.arc(64, 62, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(74, 44, 122, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4, -6);
    ctx.quadraticCurveTo(54, -52, 98, -56);
    ctx.moveTo(4, 2);
    ctx.quadraticCurveTo(54, -8, 94, -14);
    ctx.moveTo(4, 16);
    ctx.quadraticCurveTo(42, 46, 58, 86);
    ctx.stroke();

    ctx.restore();
  };

  drawWing(true);
  drawWing(false);

  ctx.fillStyle = '#251738';
  ctx.beginPath();
  ctx.ellipse(128, 128, 5, 36, 0, 0, Math.PI * 2);
  ctx.fill();

  return toTexture(canvas, { clamp: true });
}

/**
 * Botanical 1024px Ufotable-painted Wisteria (Fuji no Hana) racemes & dappled foliage.
 */
export function createWisteriaVineTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 1024);
  ctx.clearRect(0, 0, 1024, 1024);

  // Twisting dark woody vine branches across top trellis
  ctx.strokeStyle = '#33241D';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 28);
  ctx.bezierCurveTo(280, 70, 680, 12, 1024, 46);
  ctx.stroke();

  // Dappled dark-emerald pinnate leaves along upper canopy
  const leafPalette = ['#23493B', '#326650', '#4A8366', '#1B3A2F'];
  for (let i = 0; i < 64; i++) {
    const lx = (i / 64) * 1024 + Math.sin(i * 2.1) * 14;
    const ly = 26 + ((i * 37) % 72);
    const angle = ((i % 7) - 3) * 0.25;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(angle);
    ctx.fillStyle = leafPalette[i % leafPalette.length];
    ctx.beginPath();
    ctx.ellipse(0, 0, 38, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Cascading botanical racemes (tapering 5-petal blossom clusters)
  const racemes = [
    { x: 92, len: 520 },
    { x: 184, len: 740 },
    { x: 276, len: 480 },
    { x: 372, len: 860 },
    { x: 470, len: 620 },
    { x: 568, len: 900 },
    { x: 668, len: 540 },
    { x: 764, len: 780 },
    { x: 858, len: 600 },
    { x: 942, len: 470 },
  ];

  racemes.forEach((raceme, rIdx) => {
    // Thin green central flower stem
    ctx.strokeStyle = 'rgba(84, 132, 98, 0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(raceme.x, 48);
    ctx.lineTo(raceme.x + Math.sin(rIdx) * 12, 48 + raceme.len);
    ctx.stroke();

    const rows = Math.floor(raceme.len / 20);
    for (let s = 0; s < rows; s++) {
      const t = s / rows;
      const y = 56 + s * 20;
      const widthSpread = (1 - Math.pow(t, 0.85)) * 46 + 8;
      const blossoms = Math.max(1, Math.round((1 - t * 0.65) * 6));

      for (let b = 0; b < blossoms; b++) {
        const seed = rIdx * 97 + s * 31 + b * 17;
        const bx = raceme.x + Math.sin(seed * 1.7) * widthSpread;
        const by = y + Math.cos(seed * 2.3) * 7;
        const petalSize = (1 - t * 0.42) * 15 + 5;

        // Soft glowing lavender petal silhouette
        const grad = ctx.createRadialGradient(bx - 2, by - 3, 1, bx, by, petalSize * 1.25);
        if (t < 0.28) {
          grad.addColorStop(0, 'rgba(255, 252, 255, 0.96)');
          grad.addColorStop(0.55, 'rgba(232, 214, 255, 0.9)');
          grad.addColorStop(1, 'rgba(155, 114, 207, 0.12)');
        } else if (t < 0.72) {
          grad.addColorStop(0, 'rgba(245, 232, 255, 0.94)');
          grad.addColorStop(0.5, 'rgba(176, 134, 234, 0.88)');
          grad.addColorStop(1, 'rgba(92, 54, 152, 0.08)');
        } else {
          grad.addColorStop(0, 'rgba(232, 198, 255, 0.92)');
          grad.addColorStop(0.55, 'rgba(138, 92, 206, 0.86)');
          grad.addColorStop(1, 'rgba(74, 44, 122, 0)');
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(bx, by, petalSize * 0.9, petalSize * 1.15, Math.sin(seed) * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });

  return toTexture(canvas, { clamp: true });
}

/**
 * Painterly Ufotable wildflower & hydrangea meadow bank with seamless base fade.
 */
export function createMeadowFlowersTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 512);
  ctx.clearRect(0, 0, 1024, 512);

  // Soft lush grass base gradient at bottom so planes blend into meadow floor seamlessly
  const baseGrad = ctx.createLinearGradient(0, 260, 0, 512);
  baseGrad.addColorStop(0, 'rgba(30, 74, 56, 0)');
  baseGrad.addColorStop(0.45, 'rgba(28, 70, 52, 0.72)');
  baseGrad.addColorStop(1, 'rgba(22, 58, 44, 0.98)');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 260, 1024, 252);

  // Tapered grass blades with sunlit tips
  for (let i = 0; i < 360; i++) {
    const x = (i / 360) * 1024;
    const h = 110 + ((i * 53) % 190);
    const lean = ((i % 11) - 5) * 7;
    const gGrad = ctx.createLinearGradient(x, 512, x + lean, 512 - h);
    gGrad.addColorStop(0, '#1B4334');
    gGrad.addColorStop(0.65, '#2E6F55');
    gGrad.addColorStop(1, '#68B48A');
    ctx.strokeStyle = gGrad;
    ctx.lineWidth = 3 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(x, 512);
    ctx.quadraticCurveTo(x + lean * 0.45, 512 - h * 0.58, x + lean, 512 - h);
    ctx.stroke();
  }

  // Lush hydrangea clusters & lavender wildflowers
  const palette = ['#B388EB', '#E4D4FF', '#78C2FF', '#FFFDF8', '#A8E6CF', '#F3B4D4'];
  for (let i = 0; i < 190; i++) {
    const fx = (i * 83) % 1024;
    const fy = 210 + ((i * 47) % 255);
    const r = 7 + (i % 7) * 2.2;
    const color = palette[i % palette.length];

    ctx.fillStyle = color;
    for (let p = 0; p < 5; p++) {
      const ang = (p / 5) * Math.PI * 2 + i * 0.2;
      ctx.beginPath();
      ctx.arc(
        fx + Math.cos(ang) * r * 0.48,
        fy + Math.sin(ang) * r * 0.48,
        r * 0.46,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255, 232, 148, 0.9)';
    ctx.beginPath();
    ctx.arc(fx, fy, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
  }

  return toTexture(canvas, { clamp: true });
}

/**
 * Delicate single Wisteria petal sprite for 3D tumbling instanced petals.
 */
export function createWisteriaPetalTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  ctx.clearRect(0, 0, 128, 128);

  const grad = ctx.createRadialGradient(56, 54, 6, 64, 64, 52);
  grad.addColorStop(0, 'rgba(255, 250, 255, 0.98)');
  grad.addColorStop(0.5, 'rgba(216, 194, 255, 0.92)');
  grad.addColorStop(1, 'rgba(155, 114, 207, 0)');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(64, 16);
  ctx.bezierCurveTo(108, 28, 108, 92, 64, 112);
  ctx.bezierCurveTo(22, 92, 22, 28, 64, 16);
  ctx.closePath();
  ctx.fill();

  return toTexture(canvas, { clamp: true });
}

/**
 * Soft glowing particle sprite (bokeh firefly / golden ember glow).
 */
export function createBokehGlowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.28, 'rgba(255, 238, 190, 0.85)');
  grad.addColorStop(0.65, 'rgba(216, 194, 255, 0.25)');
  grad.addColorStop(1, 'rgba(216, 194, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return toTexture(canvas, { clamp: true });
}

/**
 * Fallback stylized Mount Fuji backdrop in case image hasn't loaded yet.
 */
export function createMtFujiFallbackTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 576);
  const sky = ctx.createLinearGradient(0, 0, 0, 576);
  sky.addColorStop(0, '#3B7CA5');
  sky.addColorStop(0.55, '#9BD4EC');
  sky.addColorStop(0.85, '#DFD8F6');
  sky.addColorStop(1, '#F5F0FF');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1024, 576);

  const fuji = ctx.createLinearGradient(512, 190, 512, 460);
  fuji.addColorStop(0, '#FFFFFF');
  fuji.addColorStop(0.32, '#EEF5FF');
  fuji.addColorStop(0.36, '#486090');
  fuji.addColorStop(1, '#2B3F6B');
  ctx.fillStyle = fuji;
  ctx.beginPath();
  ctx.moveTo(150, 470);
  ctx.quadraticCurveTo(370, 320, 445, 210);
  ctx.lineTo(579, 210);
  ctx.quadraticCurveTo(654, 320, 874, 470);
  ctx.closePath();
  ctx.fill();

  return toTexture(canvas, { clamp: true });
}
