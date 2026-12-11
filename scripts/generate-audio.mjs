import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const mediaDir = path.resolve(__dirname, '../public/media');

if (!fs.existsSync(mediaDir)) {
  fs.mkdirSync(mediaDir, { recursive: true });
}

function writeWav(filePath, numChannels, sampleRate, samples) {
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = samples.length * bytesPerSample;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(16, 34); // 16-bit
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(s < 0 ? s * 0x8000 : s * 0x7fff, offset);
    offset += 2;
  }

  fs.writeFileSync(filePath, buffer);
}

const sampleRate = 22050;

// 1. bgm.wav.txt - Lofi piano chord loop (~16 detik)
{
  const duration = 16;
  const totalSamples = sampleRate * duration;
  const samples = new Float32Array(totalSamples);
  // Chord progression: Cmaj7 (C4, E4, G4, B4) -> Am7 (A3, C4, E4, G4) -> Fmaj7 (F3, A3, C4, E4) -> G7sus (G3, C4, D4, F4)
  const chords = [
    [261.63, 329.63, 392.00, 493.88], // Cmaj7
    [220.00, 261.63, 329.63, 392.00], // Am7
    [174.61, 220.00, 261.63, 329.63], // Fmaj7
    [196.00, 261.63, 293.66, 349.23], // G7sus
  ];

  const chordDuration = 4; // 4s per chord
  for (let c = 0; c < chords.length; c++) {
    const chord = chords[c];
    const startSample = Math.floor(c * chordDuration * sampleRate);
    const endSample = Math.floor((c + 1) * chordDuration * sampleRate);

    for (let i = startSample; i < endSample; i++) {
      const t = (i - startSample) / sampleRate;
      let val = 0;
      chord.forEach((freq, idx) => {
        const arpeggioOffset = idx * 0.15;
        if (t >= arpeggioOffset) {
          const noteT = t - arpeggioOffset;
          const envelope = Math.exp(-noteT * 0.8) * (1 - Math.exp(-noteT * 40));
          // Soft warm tone with second harmonic
          const tone = Math.sin(2 * Math.PI * freq * noteT) * 0.7 +
                       Math.sin(4 * Math.PI * freq * noteT) * 0.2 +
                       Math.sin(6 * Math.PI * freq * noteT) * 0.1;
          val += tone * envelope * 0.25;
        }
      });
      // Soft tremolo
      const tremolo = 1 + 0.1 * Math.sin(2 * Math.PI * 2 * (i / sampleRate));
      samples[i] = val * tremolo * 0.6;
    }
  }

  // Crossfade edges to loop smoothly
  const fadeLen = Math.floor(sampleRate * 0.5);
  for (let i = 0; i < fadeLen; i++) {
    const fade = i / fadeLen;
    samples[i] *= fade;
    samples[totalSamples - 1 - i] *= fade;
  }

  writeWav(path.join(mediaDir, 'bgm.wav.txt'), 1, sampleRate, samples);
}

// 2. unlock.wav.txt - Click lembut + chime emas (~0.6 detik)
{
  const duration = 0.6;
  const samples = new Float32Array(Math.floor(sampleRate * duration));
  for (let i = 0; i < samples.length; i++) {
    const t = i / sampleRate;
    // Click at start
    const click = Math.exp(-t * 80) * (Math.random() * 2 - 1) * 0.5;
    // Golden chime at 1200Hz + 2400Hz
    const chime = (Math.sin(2 * Math.PI * 1200 * t) * 0.6 + Math.sin(2 * Math.PI * 2400 * t) * 0.3) * Math.exp(-t * 5);
    samples[i] = (click + chime) * 0.6;
  }
  writeWav(path.join(mediaDir, 'unlock.wav.txt'), 1, sampleRate, samples);
}

// 3. gift.wav.txt - Pop ceria + glockenspiel (~0.7 detik)
{
  const duration = 0.7;
  const samples = new Float32Array(Math.floor(sampleRate * duration));
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
  for (let i = 0; i < samples.length; i++) {
    const t = i / sampleRate;
    let val = 0;
    notes.forEach((freq, idx) => {
      const noteStart = idx * 0.08;
      if (t >= noteStart) {
        const noteT = t - noteStart;
        const env = Math.exp(-noteT * 7);
        val += Math.sin(2 * Math.PI * freq * noteT) * env * 0.35;
      }
    });
    samples[i] = val;
  }
  writeWav(path.join(mediaDir, 'gift.wav.txt'), 1, sampleRate, samples);
}

// 4. card.wav.txt - Swoosh kartu lembut (~0.3 detik)
{
  const duration = 0.3;
  const samples = new Float32Array(Math.floor(sampleRate * duration));
  for (let i = 0; i < samples.length; i++) {
    const t = i / sampleRate;
    const env = Math.sin((t / duration) * Math.PI);
    const noise = (Math.random() * 2 - 1) * 0.4;
    const lowFreq = Math.sin(2 * Math.PI * (200 + t * 400) * t) * 0.3;
    samples[i] = (noise + lowFreq) * env * 0.4;
  }
  writeWav(path.join(mediaDir, 'card.wav.txt'), 1, sampleRate, samples);
}

// 5. blow.wav.txt - Tiupan lilin + ding selesai (~0.8 detik)
{
  const duration = 0.8;
  const samples = new Float32Array(Math.floor(sampleRate * duration));
  for (let i = 0; i < samples.length; i++) {
    const t = i / sampleRate;
    let val = 0;
    if (t < 0.4) {
      // Wind puff
      const windEnv = Math.sin((t / 0.4) * Math.PI);
      val = (Math.random() * 2 - 1) * 0.4 * windEnv;
    } else {
      // Gentle twinkle
      const t2 = t - 0.4;
      const chime = Math.sin(2 * Math.PI * 1760 * t2) * Math.exp(-t2 * 6);
      val = chime * 0.5;
    }
    samples[i] = val;
  }
  writeWav(path.join(mediaDir, 'blow.wav.txt'), 1, sampleRate, samples);
}

// 6. voice-note.wav.txt - Pesan suara pembuat (narasi melodi lembut ~12 detik contoh)
{
  const duration = 12;
  const totalSamples = sampleRate * duration;
  const samples = new Float32Array(totalSamples);
  // Melodi hangat yang menirukan intonasi bicara hangat
  const melody = [
    { freq: 261.63, dur: 0.8 },
    { freq: 293.66, dur: 0.8 },
    { freq: 329.63, dur: 1.2 },
    { freq: 392.00, dur: 1.0 },
    { freq: 349.23, dur: 0.8 },
    { freq: 329.63, dur: 1.4 },
    { freq: 261.63, dur: 0.8 },
    { freq: 329.63, dur: 0.8 },
    { freq: 392.00, dur: 1.6 },
    { freq: 440.00, dur: 1.2 },
    { freq: 392.00, dur: 1.6 },
  ];

  let curTime = 0.5;
  melody.forEach((note) => {
    const startSample = Math.floor(curTime * sampleRate);
    const endSample = Math.min(totalSamples, Math.floor((curTime + note.dur) * sampleRate));
    for (let i = startSample; i < endSample; i++) {
      const t = (i - startSample) / sampleRate;
      const env = Math.sin((t / note.dur) * Math.PI) * Math.exp(-t * 0.5);
      // Suara seperti marimba hangat
      const tone = Math.sin(2 * Math.PI * note.freq * t) +
                   0.3 * Math.sin(4 * Math.PI * note.freq * t) +
                   0.1 * Math.sin(6 * Math.PI * note.freq * t);
      samples[i] += tone * env * 0.25;
    }
    curTime += note.dur + 0.1;
  });

  writeWav(path.join(mediaDir, 'voice-note.wav.txt'), 1, sampleRate, samples);
}

console.log('Audio files generated successfully in public/media!');