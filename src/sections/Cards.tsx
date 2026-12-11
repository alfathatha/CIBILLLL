import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from 'framer-motion';
import { Download, Heart, RotateCcw, Sparkles } from 'lucide-react';
import { useRef, useState } from 'react';
import content from '../content/content.json';
import type { Content } from '../lib/types';
import { useExperience } from '../context/ExperienceContext';
import { playSfx } from '../lib/sound';
import { downloadNode } from '../lib/download';
import { Reveal } from '../components/ui';

const data = content as Content;

export function Cards() {
  const { state, toggleFavorite, notify, goTo } = useExperience();
  const reasons = data.meta.reasons;
  const [queue, setQueue] = useState<number[]>(() => reasons.map((_, index) => index));
  const [leaving, setLeaving] = useState<number | null>(null);
  const [exporting, setExporting] = useState(false);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-240, 0, 240], [-15, 0, 15]);
  const glow = useTransform(x, [-140, 0, 140], [0.35, 0, 0.35]);
  const summaryRef = useRef<HTMLDivElement>(null);

  const front = queue[0] ?? null;
  const favorites = state.favorites.filter((id) => id >= 0 && id < reasons.length);
  const frontIsFavorite = front !== null && favorites.includes(front);
  const activeId = leaving ?? front;

  const dismiss = (direction: 1 | -1) => {
    if (front === null || leaving !== null) return;
    setLeaving(front);
    playSfx('card');
    if (direction === 1 && !frontIsFavorite) {
      toggleFavorite(front);
      notify('Disimpan ke Favoritku.');
    }
    animate(x, direction * 540, { duration: 0.24, ease: 'easeIn' });
    window.setTimeout(() => {
      setQueue((prev) => prev.filter((id) => id !== front));
      setLeaving(null);
      x.set(0);
    }, 245);
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const offset = info.offset.x;
    const velocity = info.velocity.x;
    if (offset > 90 || (offset > 35 && velocity > 650)) {
      dismiss(1);
    } else if (offset < -90 || (offset < -35 && velocity < -650)) {
      dismiss(-1);
    } else {
      animate(x, 0, { type: 'spring', stiffness: 320, damping: 26 });
    }
  };

  const handleFavorite = () => {
    if (front === null) return;
    toggleFavorite(front);
    playSfx('card');
    notify(frontIsFavorite ? 'Dihapus dari Favoritku.' : 'Disimpan ke Favoritku.');
  };

  const downloadSummary = async () => {
    if (!summaryRef.current || favorites.length === 0) return;
    setExporting(true);
    try {
      await downloadNode(summaryRef.current, 'favorit-nabila.png');
      notify('Ringkasan favorit diunduh.');
    } catch {
      notify('Ringkasan belum bisa diunduh di perangkat ini.');
    } finally {
      setExporting(false);
    }
  };

  if (front === null) {
    return (
      <section className="section cards-section" aria-label="Favoritku">
        <Reveal className="section-head">
          <span className="eyebrow">Bagian 5 · Favoritku</span>
          <h2 className="display-serif">{data.meta.favorites.title}</h2>
          <p className="section-desc">
            {favorites.length > 0
              ? 'Ini yang kamu simpan. Bisa dibuka lagi kapan saja, dan bisa diunduh.'
              : data.meta.favorites.empty}
          </p>
        </Reveal>

        <div className="summary-list">
          {favorites.map((id) => (
            <div className="summary-item" key={id}>
              <Heart size={16} fill="currentColor" aria-hidden="true" />
              <p>{reasons[id]}</p>
            </div>
          ))}
        </div>

        <div className="summary-actions">
          <button
            type="button"
            className="primary-button"
            onClick={downloadSummary}
            disabled={favorites.length === 0 || exporting}
          >
            <Download size={17} /> {exporting ? 'Menyiapkan…' : data.meta.favorites.download}
          </button>
          <button type="button" className="secondary-button" onClick={() => goTo(5)}>
            Lanjut ke kuis
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setQueue(reasons.map((_, index) => index));
              x.set(0);
            }}
          >
            <RotateCcw size={16} /> Main lagi
          </button>
        </div>

        <div className="download-card" ref={summaryRef} aria-hidden="true">
          <div className="download-card-inner">
            <span className="download-year">Favoritku</span>
            <h2>Alasan yang kusimpan</h2>
            <p>
              {favorites.length > 0
                ? favorites.map((id) => `— ${reasons[id]}`).join('\n')
                : data.meta.favorites.empty}
            </p>
            <div className="download-star">✦ ✦ ✦</div>
            <div className="download-signature">Untuk Nabila</div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section cards-section" aria-label="Kartu alasan aku sayang kamu">
      <Reveal className="section-head">
        <span className="eyebrow">Bagian 5 · Kartu sayang</span>
        <h2 className="display-serif">Alasan aku sayang kamu</h2>
        <p className="section-desc">
          Geser ke kanan untuk menyimpan. Geser ke kiri untuk memindahkan ke belakang. Tidak ada yang
          ditolak.
        </p>
      </Reveal>

      <div className="cards-stage">
        <div className="cards-stack" aria-live="polite">
          {queue
            .slice(1, 4)
            .reverse()
            .map((id) => {
              const depth = queue.indexOf(id);
              return (
                <div
                  key={id}
                  className="reason-card reason-card-back"
                  style={{
                    transform: `translateY(${depth * 9}px) scale(${1 - depth * 0.035})`,
                    opacity: 1 - depth * 0.16,
                    zIndex: 10 - depth,
                  }}
                  aria-hidden="true"
                >
                  <span className="back-heart"><Heart size={18} /></span>
                </div>
              );
            })}

          {activeId !== null && (
            <motion.div
              key={activeId}
              className="reason-card reason-card-front"
              style={{ x, rotate }}
              drag={leaving === null ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.7}
              onDragEnd={onDragEnd}
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === 'ArrowRight') {
                  event.preventDefault();
                  dismiss(1);
                }
                if (event.key === 'ArrowLeft') {
                  event.preventDefault();
                  dismiss(-1);
                }
              }}
              aria-label={`Kartu alasan ${activeId + 1} dari ${reasons.length}: ${reasons[activeId]}`}
            >
              <div className="reason-card-top">
                <span className="reason-number">alasan {String(activeId + 1).padStart(2, '0')}</span>
                <span className={`reason-heart${frontIsFavorite ? ' is-liked' : ''}`}>
                  {frontIsFavorite ? <Heart size={18} fill="currentColor" /> : <Sparkles size={18} />}
                </span>
              </div>
              <p className="reason-text">{reasons[activeId]}</p>
              <div className="reason-card-footer">
                <span className="handwriting">{data.meta.loveKutipan}</span>
                <span>{activeId + 1} / {reasons.length}</span>
              </div>
            </motion.div>
          )}
        </div>

        <motion.div className="swipe-glow" style={{ opacity: glow }} aria-hidden="true" />

        <div className="card-controls">
          <button
            type="button"
            className="card-control"
            onClick={() => dismiss(-1)}
            disabled={leaving !== null}
            aria-label="Pindahkan kartu ke belakang"
          >
            <RotateCcw size={17} />
            <span>Ke belakang</span>
          </button>
          <button
            type="button"
            className={`card-control card-control-save${frontIsFavorite ? ' saved' : ''}`}
            onClick={handleFavorite}
            disabled={leaving !== null}
            aria-label={frontIsFavorite ? 'Hapus dari favorit' : 'Simpan kartu ke favorit'}
          >
            <Heart size={17} fill={frontIsFavorite ? 'currentColor' : 'none'} />
            <span>{frontIsFavorite ? 'Tersimpan' : 'Simpan'}</span>
          </button>
        </div>
        <p className="cards-hint">atau tekan tombol panah kiri/kanan di papan ketik</p>
      </div>
    </section>
  );
}