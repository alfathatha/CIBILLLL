import content from '../content/content.json';
import type { Content } from './types';

const data = content as Content;

export function celebrationTarget(): Date {
  const [year, month, day] = data.meta.birthdayISO.split('-').map(Number);
  const [hour, minute] = data.meta.birthdayTime.split(':').map(Number);
  return new Date(year, month - 1, day, hour, minute, 0, 0);
}

export function isCelebrationActive(now = new Date()): boolean {
  return now.getTime() >= celebrationTarget().getTime();
}

export function ageAt(now = new Date()): number {
  const [year, month, day] = data.meta.birthDateISO.split('-').map(Number);
  let age = now.getFullYear() - year;
  const beforeBirthday =
    now.getMonth() < month - 1 || (now.getMonth() === month - 1 && now.getDate() < day);
  if (beforeBirthday) age -= 1;
  return Math.max(0, age);
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
}

export function countdownParts(target: Date, now = new Date()): CountdownParts {
  const totalSeconds = Math.max(0, Math.ceil((target.getTime() - now.getTime()) / 1000));
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    totalSeconds,
  };
}

export function formatCountdown(parts: CountdownParts): string {
  if (parts.days > 0) return `${parts.days} hari ${parts.hours} jam`;
  if (parts.hours > 0) return `${parts.hours} jam ${parts.minutes} menit`;
  if (parts.minutes > 0) return `${parts.minutes} menit ${parts.seconds} detik`;
  return `${parts.seconds} detik`;
}

export function formatDateLong(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

export function letterWordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}