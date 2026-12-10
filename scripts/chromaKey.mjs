import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Border flood-fill + interior green pocket removal + sheer-veil despill chroma key script.
 */
function rgbToHsv(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === gn) h = ((bn - rn) / d + 2) * 60;
    else if (max === rn) h = (((gn - bn) / d) % 6) * 60;
    else h = ((rn - gn) / d + 4) * 60;
  }
  if (h < 0) h += 360;
  const s = max === 0 ? 0 : d / max;
  return { h, s, v: max };
}

function isChromaGreen(r, g, b) {
  const { h, s, v } = rgbToHsv(r, g, b);
  const greenDominance = g - Math.max(r, b);
  return h >= 72 && h <= 165 && s >= 0.28 && v >= 0.22 && greenDominance > 18;
}

async function processChromaKey(inputPath, outputPath) {
  if (!fs.existsSync(inputPath)) {
    console.warn(`[chromaKey] Skipping missing file: ${inputPath}`);
    return;
  }

  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height } = info;
  const visited = new Uint8Array(width * height);
  const isBg = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  const tryEnqueue = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const idx = y * width + x;
    if (visited[idx]) return;
    const p = idx * 4;
    if (isChromaGreen(data[p], data[p + 1], data[p + 2])) {
      visited[idx] = 1;
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    tryEnqueue(x, 0);
    tryEnqueue(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    tryEnqueue(0, y);
    tryEnqueue(width - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = Math.floor(idx / width);
    tryEnqueue(x + 1, y);
    tryEnqueue(x - 1, y);
    tryEnqueue(x, y + 1);
    tryEnqueue(x, y - 1);
  }

  // Clear enclosed green pockets (between umbrella ribs, arms, hair strands)
  for (let idx = 0; idx < width * height; idx++) {
    if (isBg[idx]) continue;
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const { h, s, v } = rgbToHsv(r, g, b);
    if (h >= 82 && h <= 155 && s >= 0.45 && v >= 0.35 && g - Math.max(r, b) > 32) {
      isBg[idx] = 1;
    }
  }

  // Apply transparency, edge feather, and green spill desaturation
  for (let idx = 0; idx < width * height; idx++) {
    const p = idx * 4;
    if (isBg[idx]) {
      data[p + 3] = 0;
      continue;
    }

    const x = idx % width;
    const y = Math.floor(idx / width);
    let bgNeighbors = 0;
    const dirs = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ];
    for (const [dx, dy] of dirs) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < width && ny < height) {
        if (isBg[ny * width + nx]) bgNeighbors++;
      }
    }

    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const maxRB = Math.max(r, b);
    const { h, s } = rgbToHsv(r, g, b);

    if (bgNeighbors > 0) {
      data[p + 3] = Math.max(0, Math.round(255 * (1 - bgNeighbors * 0.22)));
      if (g > maxRB + 6) {
        data[p + 1] = Math.round(maxRB + (g - maxRB) * 0.15);
      }
    } else if (h >= 80 && h <= 155 && g > maxRB + 10 && s > 0.14 && r + b > 210) {
      // Remove subtle green bounce on sheer white veil while preserving Shinobu's mint-green sleeve gradient
      const despill = Math.round((r + b) * 0.5);
      data[p + 1] = Math.min(g, despill + 6);
      data[p + 3] = 228;
    }
  }

  await sharp(data, { raw: { width, height, channels: 4 } })
    .resize(1280, 1280, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 92, alphaQuality: 100 })
    .toFile(outputPath);

  console.log(`[chromaKey] Wrote transparent WebP: ${outputPath}`);
}

const charsDir = path.resolve(process.cwd(), 'public/assets/textures/characters');
await processChromaKey(
  path.join(charsDir, 'hashira_vortex_couple_raw.jpg'),
  path.join(charsDir, 'hashira_vortex_couple.webp')
);
await processChromaKey(
  path.join(charsDir, 'meadow_wedding_couple_raw.jpg'),
  path.join(charsDir, 'meadow_wedding_couple.webp')
);
