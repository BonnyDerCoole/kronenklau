// Generates the PWA icons as PNG files without any external dependency.
// Run: node scripts/make-icons.mjs
import zlib from 'node:zlib';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, '..', 'public', 'icons');
fs.mkdirSync(OUT, { recursive: true });

// ---------------------------------------------------------------------------
// Tiny PNG writer (8-bit RGBA)
// ---------------------------------------------------------------------------

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePng(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0;
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

// ---------------------------------------------------------------------------
// Geometry helpers (icon space: x, y in [-1, 1], y pointing up)
// ---------------------------------------------------------------------------

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a + (b - a) * t;
const mixRgb = (c1, c2, t) => [mix(c1[0], c2[0], t), mix(c1[1], c2[1], t), mix(c1[2], c2[2], t)];

function roundedRectContains(x, y, half, radius) {
  const qx = Math.abs(x) - (half - radius);
  const qy = Math.abs(y) - (half - radius);
  if (qx <= 0 && qy <= 0) return true;
  const dx = Math.max(qx, 0);
  const dy = Math.max(qy, 0);
  return dx * dx + dy * dy <= radius * radius;
}

const CROWN_POLY = [
  [-0.48, -0.36],
  [-0.48, -0.08],
  [-0.66, 0.46],
  [-0.42, 0.12],
  [-0.30, 0.36],
  [-0.16, 0.06],
  [0.0, 0.56],
  [0.16, 0.06],
  [0.30, 0.36],
  [0.42, 0.12],
  [0.66, 0.46],
  [0.48, -0.08],
  [0.48, -0.36],
];

const CROWN_BALLS = [
  [-0.66, 0.54, 0.078],
  [-0.30, 0.44, 0.066],
  [0.0, 0.64, 0.088],
  [0.30, 0.44, 0.066],
  [0.66, 0.54, 0.078],
];

const GEMS = [
  [-0.27, -0.235, 0.044],
  [0.0, -0.235, 0.05],
  [0.27, -0.235, 0.044],
];

function inPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

const BG_TOP = [22, 86, 98];
const BG_BOTTOM = [4, 20, 26];
const GOLD_DARK = [168, 116, 42];
const GOLD_MID = [226, 176, 74];
const GOLD_LIGHT = [251, 232, 168];
const CREAM = [255, 246, 220];

function goldShade(u, v) {
  const t = clamp(0.5 - u * 0.32 + v * 0.34, 0, 1);
  return t < 0.5 ? mixRgb(GOLD_DARK, GOLD_MID, t * 2) : mixRgb(GOLD_MID, GOLD_LIGHT, (t - 0.5) * 2);
}

// returns [r,g,b,a] (0..255) for a sample, or null for transparent
function sample(px, py, maskable) {
  // background
  let base;
  let alpha = 255;
  if (maskable) {
    const t = clamp(0.5 - py * 0.5, 0, 1);
    base = mixRgb(BG_TOP, BG_BOTTOM, t);
  } else {
    if (!roundedRectContains(px, py, 1, 0.24)) return null;
    if (!roundedRectContains(px, py, 0.9, 0.2)) {
      base = goldShade(px, py);
    } else {
      const t = clamp(0.5 - py * 0.5 + 0.08 * px, 0, 1);
      base = mixRgb(BG_TOP, BG_BOTTOM, t);
    }
  }
  // soft radial glow behind the crown
  const glow = Math.max(0, 1 - Math.hypot(px, py - 0.05) / 0.95);
  base = mixRgb(base, [40, 120, 132], glow * 0.28);

  // gold ring
  const ringOuter = maskable ? 0.8 : 0.84;
  const ringInner = maskable ? 0.745 : 0.785;
  const ringRadius = maskable ? 0.17 : 0.19;
  if (roundedRectContains(px, py, ringOuter, ringRadius) && !roundedRectContains(px, py, ringInner, ringRadius - 0.03)) {
    return [...goldShade(px, py), alpha];
  }

  // crown
  const s = maskable ? 0.66 : 0.9;
  const yCenterLocal = 0.185;
  const lx = px / s;
  const ly = py / s + yCenterLocal;

  let inCrown = inPoly(lx, ly, CROWN_POLY);
  if (!inCrown) {
    for (const [bx, by, br] of CROWN_BALLS) {
      if ((lx - bx) ** 2 + (ly - by) ** 2 <= br * br) {
        inCrown = true;
        break;
      }
    }
  }
  if (inCrown) {
    // darker band at the bottom of the crown
    if (ly < -0.11 && ly > -0.36 && lx > -0.48 && lx < 0.48) {
      base = mixRgb(GOLD_DARK, GOLD_MID, 0.45);
    } else {
      base = goldShade(lx, ly - 0.2);
    }
    // gems on the band
    for (const [gx, gy, gr] of GEMS) {
      const d = Math.hypot(lx - gx, ly - gy);
      if (d <= gr) base = mixRgb([226, 176, 74], CREAM, clamp(1 - d / gr + 0.35, 0, 1));
      else if (d <= gr + 0.014) base = [120, 80, 28];
    }
    return [...base, alpha];
  }

  return [...base, alpha];
}

function renderIcon(size, maskable) {
  const ss = 3; // supersampling per axis
  const buf = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let sy = 0; sy < ss; sy++) {
        for (let sx = 0; sx < ss; sx++) {
          const px = ((x + (sx + 0.5) / ss) / size) * 2 - 1;
          const py = -(((y + (sy + 0.5) / ss) / size) * 2 - 1);
          const c = sample(px, py, maskable);
          if (c) {
            r += c[0] * (c[3] / 255);
            g += c[1] * (c[3] / 255);
            b += c[2] * (c[3] / 255);
            a += c[3];
          }
        }
      }
      const n = ss * ss;
      const alpha = a / n;
      const i = (y * size + x) * 4;
      buf[i] = alpha > 0 ? Math.round((r / n) * (255 / alpha)) : 0;
      buf[i + 1] = alpha > 0 ? Math.round((g / n) * (255 / alpha)) : 0;
      buf[i + 2] = alpha > 0 ? Math.round((b / n) * (255 / alpha)) : 0;
      buf[i + 3] = Math.round(alpha);
    }
  }
  return encodePng(size, size, buf);
}

const targets = [
  ['icon-192.png', 192, false],
  ['icon-512.png', 512, false],
  ['icon-maskable-512.png', 512, true],
  ['icon-180.png', 180, false],
];

for (const [name, size, maskable] of targets) {
  const png = renderIcon(size, maskable);
  fs.writeFileSync(path.join(OUT, name), png);
  console.log(`geschrieben: public/icons/${name} (${size}px, ${(png.length / 1024).toFixed(1)} kB)`);
}
