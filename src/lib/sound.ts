import { Howl } from 'howler';
import { asset } from './asset';

type SoundName = 'unlock' | 'gift' | 'card' | 'blow';

const FILES: Record<SoundName, string> = {
  unlock: '/media/unlock.wav.txt',
  gift: '/media/gift.wav.txt',
  card: '/media/card.wav.txt',
  blow: '/media/blow.wav.txt',
};

const BGM = '/media/bgm.wav.txt';
const VOICE = 'media/voice-note.wav.txt';

export function formatForSource(source: string): string[] | undefined {
  const clean = source.split('?')[0].toLowerCase();
  if (clean.endsWith('.wav.txt')) return ['wav'];
  if (clean.endsWith('.mp3')) return ['mp3'];
  if (clean.endsWith('.aac')) return ['aac'];
  if (clean.endsWith('.m4a')) return ['m4a'];
  if (clean.endsWith('.ogg')) return ['ogg'];
  if (clean.endsWith('.wav')) return ['wav'];
  if (clean.endsWith('.webm')) return ['webm'];
  return undefined;
}

let sfxOn = true;
let musicOn = true;
let musicStarted = false;

const sfxCache = new Map<SoundName, Howl>();
let bgm: Howl | null = null;

function ensureSfx(name: SoundName): Howl | null {
  if (!sfxOn) return null;
  let sound = sfxCache.get(name);
  if (!sound) {
    sound = new Howl({ src: [asset(FILES[name])], preload: true, volume: 0.6, format: formatForSource(FILES[name]) });
    sfxCache.set(name, sound);
  }
  return sound;
}

export function playSfx(name: SoundName): void {
  const sound = ensureSfx(name);
  if (!sound) return;
  sound.stop();
  sound.play();
}

export function setSfxEnabled(enabled: boolean): void {
  sfxOn = enabled;
  if (!enabled) {
    sfxCache.forEach((sound) => sound.stop());
  }
}

function ensureBgm(): Howl | null {
  if (!bgm) {
    bgm = new Howl({
      src: [asset(BGM)],
      loop: true,
      volume: 0.4,
      preload: true,
      format: formatForSource(BGM),
    });
  }
  return bgm;
}

export function startMusic(): void {
  if (!musicOn) return;
  const sound = ensureBgm();
  if (!sound) return;
  musicStarted = true;
  if (!sound.playing()) sound.play();
}

export function pauseMusic(): void {
  bgm?.pause();
}

export function setMusicEnabled(enabled: boolean): void {
  musicOn = enabled;
  if (enabled) {
    if (musicStarted) startMusic();
  } else {
    pauseMusic();
  }
}

export function duckMusic(): void {
  if (!bgm || !bgm.playing()) return;
  bgm.fade(0.4, 0.12, 500);
}

export function unduckMusic(): void {
  if (!bgm) return;
  bgm.fade(0.12, 0.4, 700);
}

export function stopMusic(): void {
  bgm?.fade(0.4, 0, 400);
}

export { VOICE, BGM };