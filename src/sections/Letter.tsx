import { motion } from 'framer-motion';
import { FastForward, MailOpen, Type } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import content from '../content/content.json';
import type { Content } from '../lib/types';
import { useExperience } from '../context/ExperienceContext';
import { useTypewriter } from '../lib/typewriter';
import { asset } from '../lib/asset';

const data = content as Content;

export function Letter() {
  const { completeLetter } = useExperience();
  const letter = data.meta.letter;
  const paragraphs = useMemo(() => letter.text.split('\n\n').filter(Boolean), [letter.text]);
  const fullText = useMemo(() => paragraphs.join('\n\n'), [paragraphs]);
  const { text, done, speedUp, finish } = useTypewriter(fullText, {
    speed: 14,
    startDelay: 650,
  });

  const rendered = text.split('\n\n');
  const totalChars = fullText.length;
  const progress = totalChars > 0 ? Math.round((text.length / totalChars) * 100) : 100;

  useEffect(() => {
    if (done) completeLetter();
  }, [done, completeLetter]);

  return (
    <section className="section letter-section" aria-label="Surat">
      <div className="section-head">
        <span className="eyebrow">Bagian 7 · Surat</span>
        <h2 className="display-serif">Ada yang ingin aku katakan</h2>
        <p className="section-desc">
          Bukan tanpa jeda, kok. Ketuk surat untuk mempercepat, atau tampilkan semuanya.
        </p>
      </div>

      <motion.div
        className="letter-paper"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        onClick={speedUp}
        role="article"
        aria-label={letter.title}
      >
        <div className="letter-stamp">
          <MailOpen size={16} />
          <span>Dari {data.meta.creatorName}</span>
        </div>
        <h3 className="handwriting">{letter.title}</h3>
        <div className="letter-text" aria-live="polite">
          {rendered.map((paragraph, index) => {
            const last = index === rendered.length - 1;
            return (
              <p key={index}>
                {paragraph}
                {last && !done && <span className="type-cursor" aria-hidden="true" />}
              </p>
            );
          })}
        </div>
        {done && (
          <motion.div
            className="letter-signature handwriting"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {letter.signature}
          </motion.div>
        )}
      </motion.div>

      <div className="letter-controls">
        <button
          type="button"
          className="secondary-button"
          onClick={() => {
            speedUp();
          }}
          disabled={done}
          aria-label="Percepat ketikan"
        >
          <FastForward size={16} /> Percepat
        </button>
        <button type="button" className="secondary-button" onClick={finish} disabled={done}>
          <Type size={16} /> Tampilkan semua
        </button>
        <span className="letter-progress" aria-live="polite">
          {done ? 'Surat terbaca' : `${progress}%`}
        </span>
      </div>

      {letter.video?.src && (
        <motion.div
          className="video-block"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <p className="eyebrow">Video singkat</p>
          <video
            controls
            playsInline
            preload="metadata"
            aria-label={letter.video.title || 'Video pendek dari kamu'}
            src={asset(letter.video.src)}
            onLoadedMetadata={(event) => {
              const maxSeconds = letter.video?.maxSeconds ?? 60;
              if (event.currentTarget.duration > maxSeconds) event.currentTarget.pause();
            }}
          />
          {letter.video.title && <p className="video-title">{letter.video.title}</p>}
        </motion.div>
      )}

      <p className="letter-note">Kalau ingin, baca sekali lagi. Tidak ada yang buru-buru.</p>
    </section>
  );
}