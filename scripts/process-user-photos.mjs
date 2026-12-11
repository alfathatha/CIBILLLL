import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const sourceDir = 'C:\\Users\\Atta\\Downloads';
const targetDir = path.resolve(process.cwd(), 'public', 'media');

const inputs = [
  'WhatsApp Image 2026-11-26 at 20.10.40.jpeg',
  'WhatsApp Image 2026-11-26 at 20.10.41.jpeg',
  'WhatsApp Image 2026-11-26 at 20.10.41 (1).jpeg',
  'WhatsApp Image 2026-12-11 at 13.37.20.jpeg',
];

fs.mkdirSync(targetDir, { recursive: true });

for (let i = 0; i < inputs.length; i += 1) {
  const source = path.join(sourceDir, inputs[i]);
  const output = path.join(targetDir, `photo-0${i + 1}.webp`);
  const metadata = await sharp(source).metadata();
  let best = null;

  for (const quality of [82, 72, 62, 52, 45, 38, 32]) {
    const buffer = await sharp(source)
      .rotate()
      .resize({ width: 1080, height: 1080, fit: 'inside', withoutEnlargement: true })
      .webp({ quality, effort: 5 })
      .toBuffer();
    best = buffer;
    if (buffer.length <= 150_000) break;
  }

  fs.writeFileSync(output, best);
  console.log({
    input: inputs[i],
    output: `photo-0${i + 1}.webp`,
    originalWidth: metadata.width,
    originalHeight: metadata.height,
    originalBytes: fs.statSync(source).size,
    outputBytes: best.length,
    okUnder150KB: best.length <= 150_000,
  });
}