import { AnimatePresence, motion } from 'framer-motion';
import { Headphones } from 'lucide-react';
import { useMemo, useState } from 'react';
import content from '../content/content.json';
import type { Content } from '../lib/types';
import { useExperience } from '../context/ExperienceContext';
import { useTypewriter } from '../lib/typewriter';
import { celebrationTarget, formatDateLong } from '../lib/date';
import { useCountdown } from '../lib/hooks';
import { playSfx, startMusic } from '../lib/sound';
import { burst, celebrate } from '../lib/confetti';

const data = content as Content;

export function Opening() {
  const { goTo, revealSecret } = useExperience();
  const target = useMemo(() => celebrationTarget(), []);
  const parts = useCountdown(target);
  const active = parts.totalSeconds === 0;
  const [clicks, setClicks] = useState(0);
  const [starting, setStarting] = useState(false);

  const greeting = `Selamat ulang tahun, ${data.meta.recipientFull}`;
  const speed = 42;
  const { text, done } = useTypewriter(greeting, { speed, startDelay: 500 });

  const tapName = () => {
    const next = clicks + 1;
    if (next >= data.meta.easterEggNameClicks) {
      setClicks(0);
      burst({ x: 0.5, y: 0.4 }, 60);
      revealSecret();
    } else {
      setClicks(next);
    }
  };

  const start = () => {
    if (starting || !active) return;
    setStarting(true);
    startMusic();
    playSfx('unlock');
    burst({ x: 0.5, y: 0.55 }, 120);
    celebrate();
    window.setTimeout(() => goTo(2), 880);
  };

  return (
    <section className="opening-screen" aria-label="Pembuka">
      <div className="opening-balloons" aria-hidden="true">
        <span className="balloon balloon-1" />
        <span className="balloon balloon-2" />
        <span className="balloon balloon-3" />
        <span className="balloon balloon-4" />
      </div>

      <div className="opening-inner">
        <p className="opening-eyebrow">Hari ini, untuk kamu</p>
        <h1
          className="opening-name"
          onClick={tapName}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              tapName();
            }
          }}
          role="button"
          tabIndex={0}
          aria-label="Nama Nabila. Ada kejutan kecil kalau diajak berkenalan lebih dekat."
        >
          {text}
          {!done && <span className="type-cursor" aria-hidden="true" />}
        </h1>

        <AnimatePresence>
          {done && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="opening-body"
            >
              <p className="opening-line">{data.meta.openings[1]}</p>

              {active ? (
                <button type="button" className="primary-button opening-button" onClick={start} disabled={starting}>
                  {starting ? 'Membuka…' : 'Buka kejutannya'}
                </button>
              ) : (
                <div className="countdown-card" role="timer" aria-live="polite">
                  <p className="countdown-title">Sabar ya, sayang</p>
                  <div className="countdown-grid">
                    <div>
                      <strong>{String(parts.days).padStart(2, '0')}</strong>
                      <span>hari</span>
                    </div>
                    <div>
                      <strong>{String(parts.hours).padStart(2, '0')}</strong>
                      <span>jam</span>
                    </div>
                    <div>
                      <strong>{String(parts.minutes).padStart(2, '0')}</strong>
                      <span>menit</span>
                    </div>
                    <div>
                      <strong>{String(parts.seconds).padStart(2, '0')}</strong>
                      <span>detik</span>
                    </div>
                  </div>
                  <p className="countdown-note">
                    Kejutan ini sengaja disiapkan untuk {formatDateLong(data.meta.birthdayISO)} pukul{' '}
                    {data.meta.birthdayTime}. Sampai saat itu, biarkan aku menyimpannya dulu.
                  </p>
                </div>
              )}

              <p className="opening-hint">
                <Headphones size={14} aria-hidden="true" /> Pakai earphone supaya suasananya lebih hangat.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}