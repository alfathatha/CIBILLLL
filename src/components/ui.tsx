import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from 'framer-motion';
import {
  Check,
  Download,
  Heart,
  Lock,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  Share2,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useExperience } from '../context/ExperienceContext';
import { useTypewriter } from '../lib/typewriter';
import { pauseMusic, startMusic, duckMusic, unduckMusic, VOICE, formatForSource } from '../lib/sound';
import { asset } from '../lib/asset';
import type { Certificate } from '../lib/types';
import { SECTION_LABELS } from '../lib/types';
import { Howl } from 'howler';

export function Reveal({
  children,
  delay = 0,
  className,
  y = 18,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}) {
  const systemReduce = useReducedMotion();
  const { reducedMotion } = useExperience();
  const reduce = systemReduce || reducedMotion;
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={reduce ? { duration: 0 } : { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function MusicButton() {
  const { state, updateSettings } = useExperience();
  const isMuted = !state.settings.music;

  const toggle = () => {
    const next = !isMuted;
    updateSettings({ music: next });
    if (next) startMusic();
    else pauseMusic();
  };

  return (
    <button
      type="button"
      className="icon-btn"
      onClick={toggle}
      aria-label={isMuted ? 'Nyalakan musik latar' : 'Matikan musik latar'}
      title={isMuted ? 'Musik: mati' : 'Musik: nyala'}
    >
      {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
    </button>
  );
}

function SettingSwitch({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="setting-row">
      <div>
        <strong>{label}</strong>
        <p style={{ margin: '0.1rem 0 0', fontSize: '0.78rem', color: '#8a6f6a' }}>{description}</p>
      </div>
      <label className="switch">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          aria-label={label}
        />
        <span className="slider" />
      </label>
    </div>
  );
}

export function SettingsButton() {
  const { state, updateSettings, resetAll } = useExperience();
  const [open, setOpen] = useState(false);

  const handleReset = () => {
    if (window.confirm('Mulai dari awal? Posisi, favorit, dan bagian yang sudah dibuka akan dihapus.')) {
      resetAll();
      setOpen(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className="icon-btn"
        onClick={() => setOpen((value) => !value)}
        aria-label="Pengaturan"
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <Settings2 size={18} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              className="modal-sheet"
              initial={{ scale: 0.94, y: 12, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.96, y: 8, opacity: 0 }}
              transition={{ duration: 0.24 }}
              onClick={(event) => event.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Pengaturan"
            >
              <div className="modal-head">
                <h3>Pengaturan</h3>
                <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="Tutup pengaturan">
                  <X size={18} />
                </button>
              </div>
              <SettingSwitch
                label="Musik latar"
                description="Mulai setelah ketukan pertama."
                checked={state.settings.music}
                onChange={(checked) => updateSettings({ music: checked })}
              />
              <SettingSwitch
                label="Efek suara"
                description="Klik, kado, dan lilin."
                checked={state.settings.sfx}
                onChange={(checked) => updateSettings({ sfx: checked })}
              />
              <SettingSwitch
                label="Getar ponsel"
                description="Hanya di perangkat yang mendukung."
                checked={state.settings.vibration}
                onChange={(checked) => updateSettings({ vibration: checked })}
              />
              <SettingSwitch
                label="Kurangi gerakan"
                description="Animasi besar diganti transisi lembut."
                checked={state.settings.motion}
                onChange={(checked) => updateSettings({ motion: checked })}
              />
              <div className="settings-note">
                <Check size={15} /> Tanpa akun, tanpa data, tanpa pelacak.
              </div>
              <button type="button" className="reset-link" onClick={handleReset}>
                <RotateCcw size={15} /> Mulai dari awal
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function TopBar({
  onSkip,
  showSkip,
}: {
  onSkip?: () => void;
  showSkip?: boolean;
}) {
  return (
    <div className="top-bar">
      <div className="top-bar-brand">
        <span className="brand-mark" aria-hidden="true">
          <Heart size={13} fill="currentColor" />
        </span>
        Untuk Nabila
      </div>
      <div className="top-bar-actions">
        {showSkip && (
          <button type="button" className="skip-btn" onClick={onSkip}>
            Lewati <span aria-hidden="true">→</span>
          </button>
        )}
        <MusicButton />
        <SettingsButton />
      </div>
    </div>
  );
}

export function ProgressDots() {
  const { section, canNavigate, goTo, replayGate } = useExperience();
  const labels = SECTION_LABELS;

  return (
    <div className="nav-dots" role="tablist" aria-label="Pindah ke bagian yang sudah dilewati">
      {labels.map((label, target) => {
        const disabled = !canNavigate(target);
        const active = target === section;
        const passed = target < section;
        return (
          <button
            key={target}
            type="button"
            className={`nav-dot${active ? ' active' : ''}${passed ? ' passed' : ''}`}
            disabled={disabled}
            onClick={() => (target === 0 ? replayGate() : goTo(target))}
            role="tab"
            aria-label={`${label}, bagian ${target + 1} dari 8`}
            aria-selected={active}
            title={label}
          />
        );
      })}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className={`modal-sheet ${className ?? ''}`}
            initial={{ scale: 0.94, y: 14, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, y: 8, opacity: 0 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={title}
          >
            <div className="modal-head">
              <h3>{title}</h3>
              <button type="button" className="icon-btn" onClick={onClose} aria-label="Tutup">
                <X size={18} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Toast() {
  const { toast } = useExperience();
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          className="toast"
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.98 }}
        >
          {toast}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function VoicePlayer({
  title,
  durationLabel,
  src = VOICE,
}: {
  title: string;
  durationLabel?: string;
  src?: string;
}) {
  const soundRef = useRef<Howl | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState(false);
  const hasDucked = useRef(false);

  useEffect(() => {
    const sound = new Howl({
      src: [asset(src)],
      preload: true,
      volume: 0.85,
      format: formatForSource(src),
      onload: () => {
        setDuration(sound.duration() || 0);
        setError(false);
      },
      onloaderror: () => setError(true),
      onplay: () => setPlaying(true),
      onpause: () => setPlaying(false),
      onend: () => {
        setPlaying(false);
        setProgress(0);
        if (hasDucked.current) {
          unduckMusic();
          hasDucked.current = false;
        }
      },
    });
    soundRef.current = sound;
    return () => {
      sound.unload();
      if (hasDucked.current) {
        unduckMusic();
        hasDucked.current = false;
      }
    };
  }, [src]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      const sound = soundRef.current;
      if (!sound) return;
      const total = sound.duration() || duration;
      const current = Number(sound.seek()) || 0;
      if (total > 0) {
        setProgress(Math.min(1, current / total));
        setDuration(total);
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [playing, duration]);

  const toggle = () => {
    const sound = soundRef.current;
    if (!sound || error) return;
    if (playing) {
      sound.pause();
      unduckMusic();
      hasDucked.current = false;
    } else {
      if (sound.playing()) {
        sound.seek(0);
      }
      sound.play();
      duckMusic();
      hasDucked.current = true;
    }
  };

  const timeLabel = (seconds: number) => {
    const value = Math.max(0, Math.floor(seconds));
    return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`;
  };

  return (
    <div className="voice-player" aria-label={`Pesan suara: ${title}`}>
      <div className="voice-top">
        <button
          type="button"
          className="play-button"
          onClick={toggle}
          disabled={error}
          aria-label={playing ? 'Jeda pesan suara' : 'Putar pesan suara'}
        >
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <div className="voice-meta">
          <strong>{title}</strong>
          <div className="voice-timeline">
            <span className="voice-fill" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
          <small>
            {error
              ? 'Pesan suara belum tersedia.'
              : `${durationLabel ?? 'Pesan suara'} · ${timeLabel(duration * progress)} / ${timeLabel(duration)}`}
          </small>
        </div>
        <span className="voice-icon" aria-hidden="true">
          <Music2 size={18} />
        </span>
      </div>
      {error && <p className="voice-error">Musik latar tidak berfungsi, tetapi surat tetap siap dibaca.</p>}
    </div>
  );
}

export function ScratchCard({
  certificate,
  onReveal,
}: {
  certificate: Certificate;
  onReveal?: () => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [revealed, setRevealed] = useState(false);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const distance = useRef(0);

  const drawFoil = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const rect = wrap.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);
    const gradient = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    gradient.addColorStop(0, '#f7c9b9');
    gradient.addColorStop(0.45, '#e8a1b0');
    gradient.addColorStop(1, '#d9a441');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, rect.width, rect.height);
    ctx.fillStyle = 'rgba(255, 252, 245, 0.9)';
    ctx.font = '800 11px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GORES UNTUK MEMBUKA', rect.width / 2, rect.height / 2);
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      ctx.moveTo((i / 8) * rect.width, 0);
      ctx.lineTo((i / 8) * rect.width, rect.height);
    }
    ctx.strokeStyle = '#fff';
    ctx.stroke();
  }, []);

  useEffect(() => {
    if (revealed) return;
    drawFoil();
    const wrap = wrapRef.current;
    if (!wrap) return;
    const observer = new ResizeObserver(() => drawFoil());
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [drawFoil, revealed]);

  const reveal = useCallback(() => {
    setRevealed(true);
    onReveal?.();
  }, [onReveal]);

  const erase = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (last.current) {
      distance.current += Math.hypot(x - last.current.x, y - last.current.y);
    }
    last.current = { x, y };
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (distance.current > 240) reveal();
  };

  return (
    <div className="coupon">
      <div className="coupon-inner">
        <span className="coupon-eyebrow">Kupon janji</span>
        <h4>{certificate.title}</h4>
        <p>{certificate.text}</p>
      </div>
      {!revealed && (
        <canvas
          ref={canvasRef}
          className="coupon-scratch"
          role="button"
          tabIndex={0}
          aria-label="Gores kupon untuk membuka isi"
          onPointerDown={(event) => {
            drawing.current = true;
            distance.current = 0;
            last.current = null;
            event.currentTarget.setPointerCapture(event.pointerId);
            erase(event);
          }}
          onPointerMove={(event) => {
            if (!drawing.current) return;
            erase(event);
          }}
          onPointerUp={(event) => {
            drawing.current = false;
            last.current = null;
            if (event.currentTarget.hasPointerCapture(event.pointerId)) {
              event.currentTarget.releasePointerCapture(event.pointerId);
            }
          }}
          onPointerCancel={() => {
            drawing.current = false;
            last.current = null;
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              reveal();
            }
          }}
        />
      )}
      {revealed && (
        <motion.div
          className="coupon-reveal"
          initial={{ opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          aria-hidden="true"
        >
          <Sparkles size={22} />
          <span>Terbuka</span>
        </motion.div>
      )}
      <div className="coupon-actions">
        <button type="button" className="text-button" onClick={reveal}>
          {revealed ? 'Kupon terbuka' : 'Tampilkan tanpa gores'}
        </button>
      </div>
    </div>
  );
}

export { useTypewriter };