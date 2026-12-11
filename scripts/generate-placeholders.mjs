import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const mediaDir = path.resolve(__dirname, '../public/media');

fs.mkdirSync(mediaDir, { recursive: true });

// Placeholder SVG: elegant warm/rose/blush gradient tile with a soft abstract ornament.
function placeholderSVG({ w = 1080, h = 1400, tone = 'rose', label = '', seed = 1 }) {
  const palettes = {
    rose: ['#FBE9E1', '#F4C7CE', '#E8A0AC', '#C97B8B'],
    peach: ['#FDF0E7', '#F8D2B8', '#F0B393', '#D99B75'],
    cream: ['#FFF6EE', '#FBE9D6', '#F1D3BB', '#D9B59B'],
    gold: ['#FBF3E4', '#F3DFBC', '#E5C38C', '#B9904F'],
    lilac: ['#F4EDF6', '#E5D8E9', '#CBB7D6', '#9C7FA6'],
    mint: ['#E9F2EC', '#CBE2D2', '#9FC5AA', '#6B9578'],
  }[tone] || ['#FBE9E1', '#F4C7CE', '#E8A0AC', '#C97B8B'];

  const seedValue = seed % 7;
  const shapes = `
    <circle cx="180" cy="220" r="150" fill="${palettes[1]}" opacity="0.55"/>
    <circle cx="900" cy="980" r="220" fill="${palettes[2]}" opacity="0.45"/>
    <ellipse cx="700" cy="260" rx="260" ry="120" fill="${palettes[3]}" opacity="0.22" transform="rotate(-18 700 260)"/>
    <path d="M0 ${h - 140} C ${w * 0.25} ${h - 380}, ${w * 0.55} ${h + 40}, ${w} ${h - 180} L ${w} ${h} L 0 ${h} Z" fill="${palettes[1]}" opacity="0.5"/>
    ${seedValue % 2 ? `<path d="M ${w * 0.72} ${h * 0.58} c 40 -140, 180 -200, 260 -120 c 70 70, 10 180, -80 220 c -120 45, -200 -20, -180 -100 z" fill="${palettes[2]}" opacity="0.55"/>` : ''}
  `;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${palettes[0]}"/>
        <stop offset="1" stop-color="${palettes[2]}"/>
      </linearGradient>
      <filter id="soft"><feGaussianBlur stdDeviation="18"/></filter>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#bg)"/>
    ${shapes}
    <g transform="translate(90 120)" opacity="0.9">
      <circle cx="60" cy="60" r="46" fill="${palettes[3]}" opacity="0.9"/>
      <circle cx="130" cy="55" r="30" fill="${palettes[1]}" opacity="0.95"/>
      <path d="M 60 106 L 76 150 L 60 194 L 44 150 Z" fill="${palettes[3]}" opacity="0.9"/>
      <path d="M 200 92 c 18 -46, 58 -66, 100 -58 c -8, 40, -40, 64, -100 58 z" fill="${palettes[1]}" opacity="0.9"/>
    </g>
    <text x="${w / 2}" y="${h * 0.78}" text-anchor="middle" font-family="Georgia, serif" font-size="${h * 0.09}" fill="${palettes[3]}" opacity="0.95" letter-spacing="2">${label || 'Untuk Nabila'}</text>
    <text x="${w / 2}" y="${h * 0.84}" text-anchor="middle" font-family="Georgia, serif" font-size="${h * 0.035}" fill="${palettes[3]}" opacity="0.75" letter-spacing="6">placeholder · ganti dengan fotonya</text>
  </svg>`;
}

const entries = [
  ['timeline-01.svg', 'Kenal pertama', 'rose', 1],
  ['timeline-02.svg', 'Kencan pertama', 'peach', 2],
  ['timeline-03.svg', 'Jadian', 'lilac', 3],
  ['timeline-04.svg', 'Perjalanan', 'cream', 4],
  ['timeline-05.svg', 'Konyol', 'peach', 5],
  ['timeline-06.svg', 'Sekarang', 'rose', 6],
  ['timeline-07.svg', 'Hari ini', 'mint', 7],
  ['timeline-08.svg', 'Kehadiran', 'gold', 8],
  ['gift-01.svg', 'Kado 1', 'rose', 11],
  ['gift-02.svg', 'Kado 2', 'peach', 12],
  ['gift-03.svg', 'Kado 3', 'gold', 13],
  ['letter-01.svg', 'Pesan suara', 'lilac', 21],
  ['finale-01.svg', 'Penutup', 'rose', 31],
  ['day.svg', 'Tanggal ini', 'cream', 41],
];

for (const [file, label, tone, seed] of entries) {
  fs.writeFileSync(path.join(mediaDir, file), placeholderSVG({ label, tone, seed }), 'utf8');
}

console.log('SVG placeholder media generated in public/media!');