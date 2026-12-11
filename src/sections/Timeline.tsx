import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import content from '../content/content.json';
import type { Content, TimelineEntry } from '../lib/types';
import { Reveal } from '../components/ui';
import { asset } from '../lib/asset';

const data = content as Content;

function PhotoOnly({
  entry,
  onOpen,
}: {
  entry: TimelineEntry;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      className="photo-only-tile"
      onClick={onOpen}
      aria-label={`Perbesar foto: ${entry.alt}`}
    >
      <img src={asset(entry.image)} alt={entry.alt} loading="lazy" />
      <span className="photo-zoom" aria-hidden="true">Perbesar</span>
    </button>
  );
}

function PhotoLightbox({
  entries,
  index,
  close,
  setIndex,
}: {
  entries: TimelineEntry[];
  index: number | null;
  close: () => void;
  setIndex: (index: number) => void;
}) {
  const touchStart = useRef<number | null>(null);
  const active = index !== null ? entries[index] : null;

  useEffect(() => {
    if (index === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
      if (event.key === 'ArrowRight') setIndex((index + 1) % entries.length);
      if (event.key === 'ArrowLeft') setIndex((index - 1 + entries.length) % entries.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, entries.length, close, setIndex]);

  return (
    <AnimatePresence>
      {active && index !== null && (
        <motion.div
          className="lightbox-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
          role="dialog"
          aria-modal="true"
          aria-label={`Foto ${index + 1} dari ${entries.length}`}
        >
          <motion.div
            className="lightbox-card"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            onClick={(event) => event.stopPropagation()}
            onTouchStart={(event) => {
              touchStart.current = event.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(event) => {
              if (touchStart.current == null) return;
              const delta = event.changedTouches[0].clientX - touchStart.current;
              if (Math.abs(delta) > 48) {
                setIndex((index + (delta < 0 ? 1 : -1) + entries.length) % entries.length);
              }
              touchStart.current = null;
            }}
          >
            <div className="lightbox-toolbar">
              <span>{index + 1} / {entries.length}</span>
              <button type="button" className="icon-btn" onClick={close} aria-label="Tutup foto">
                <X size={19} />
              </button>
            </div>
            <div className="lightbox-image-wrap">
              <button
                type="button"
                className="lightbox-arrow left"
                onClick={() => setIndex((index - 1 + entries.length) % entries.length)}
                aria-label="Foto sebelumnya"
              >
                <ChevronLeft size={22} />
              </button>
              <img src={asset(active.image)} alt={active.alt} />
              <button
                type="button"
                className="lightbox-arrow right"
                onClick={() => setIndex((index + 1) % entries.length)}
                aria-label="Foto berikutnya"
              >
                <ChevronRight size={22} />
              </button>
            </div>
            <div className="lightbox-caption">
              <span>{index + 1} / {entries.length}</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Timeline() {
  const entries = data.meta.timeline;
  const [lightbox, setLightbox] = useState<number | null>(null);
  const close = useCallback(() => setLightbox(null), []);
  const setIndex = useCallback((index: number) => setLightbox(index), []);

  return (
    <section className="section timeline-section photos-section" aria-label="Foto-foto">
      <Reveal className="section-head">
        <span className="eyebrow">Bagian 4 · Foto</span>
        <h2 className="display-serif">Foto-foto</h2>
        <p className="section-desc">Ketuk foto untuk lihat penuh. Geser untuk foto berikutnya.</p>
      </Reveal>

      <div className="photo-grid">
        {entries.map((entry, index) => (
          <Reveal key={`${entry.image}-${index}`} delay={Math.min(index * 0.05, 0.28)} className="photo-grid-item">
            <PhotoOnly entry={entry} onOpen={() => setLightbox(index)} />
          </Reveal>
        ))}
      </div>

      <PhotoLightbox entries={entries} index={lightbox} close={close} setIndex={setIndex} />
    </section>
  );
}