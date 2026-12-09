// Renders the app icons (img/icon-192.png, img/icon-512.png) with no dependencies:
// a dark violet square, a gold ring and a four-pointed star. Run: node scripts/make-icons.mjs
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, t))));
const BG1 = [58, 36, 104], BG2 = [18, 11, 34], GOLD = [217, 180, 90];

function pixel(x, y) {
  // x, y in [-1, 1]
  const r = Math.hypot(x, y);
  let c = mix(BG1, BG2, r / 1.2);
  const ring = Math.abs(r - 0.72);
  c = mix(c, GOLD, 1 - (ring - 0.025) / 0.012);
  // four-pointed star: |x|^p + |y|^p <= s^p with p < 1
  const p = 0.5, s = 0.5;
  const star = Math.pow(Math.abs(x), p) + Math.pow(Math.abs(y), p);
  c = mix(c, GOLD, (Math.pow(s, p) - star) / 0.02);
  return c;
}

function png(size) {
  const raw = Buffer.alloc(size * (size * 3 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      // 2x2 supersampling for smooth edges
      let acc = [0, 0, 0];
      for (const [dx, dy] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) {
        const c = pixel(((x + dx) / size) * 2 - 1, ((y + dy) / size) * 2 - 1);
        acc = acc.map((v, i) => v + c[i] / 4);
      }
      acc.forEach((v, i) => { raw[y * (size * 3 + 1) + 1 + x * 3 + i] = Math.round(v); });
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2; // 8-bit RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0)),
  ]);
}

for (const size of [192, 512]) {
  writeFileSync(new URL(`../img/icon-${size}.png`, import.meta.url), png(size));
  console.log(`img/icon-${size}.png`);
}
