import { AnimatePresence, motion } from 'framer-motion';
import { Lock, LockOpen } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import content from '../content/content.json';
import type { Content } from '../lib/types';
import { useExperience } from '../context/ExperienceContext';
import { useVibration } from '../lib/hooks';
import { playSfx } from '../lib/sound';
import { burst } from '../lib/confetti';
import { Modal, MusicButton, SettingsButton } from '../components/ui';

const data = content as Content;

function digits(value: string, max: number): string {
  return value.replace(/\D/g, '').slice(0, max);
}

export function Gate() {
  const { unlockGate, notify, state, reducedMotion } = useExperience();
  const [values, setValues] = useState({ day: '', month: '', year: '' });
  const [errors, setErrors] = useState(0);
  const [shaking, setShaking] = useState(false);
  const [opening, setOpening] = useState(false);
  const [surrenderOpen, setSurrenderOpen] = useState(false);
  const dayRef = useRef<HTMLInputElement>(null);
  const monthRef = useRef<HTMLInputElement>(null);
  const yearRef = useRef<HTMLInputElement>(null);
  const unlockTimer = useRef<number | null>(null);
  const shakeTimer = useRef<number | null>(null);
  const vibrate = useVibration(state.settings.vibration);

  useEffect(() => {
    return () => {
      if (unlockTimer.current !== null) window.clearTimeout(unlockTimer.current);
      if (shakeTimer.current !== null) window.clearTimeout(shakeTimer.current);
    };
  }, []);

  const release = useCallback(() => {
    playSfx('unlock');
    burst({ x: 0.5, y: 0.6 }, 140);
    vibrate([30, 40, 70]);
    setOpening(true);
    if (unlockTimer.current !== null) window.clearTimeout(unlockTimer.current);
    unlockTimer.current = window.setTimeout(() => {
      unlockGate();
      notify('Gembok terbuka. Selamat datang di kejutannya.');
    }, 850);
  }, [unlockGate, notify, vibrate]);

  const handleSurrender = useCallback(() => {
    setSurrenderOpen(true);
    notify('Lima kali salah. Aku kasih jalan: kamu boleh minta tolong.');
  }, [notify]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (opening) return;
    const code = data.meta.secretCode;
    const day = Number(values.day);
    const month = Number(values.month);
    const year = Number(values.year);

    if (day === code.day && month === code.month && year === code.year) {
      release();
      return;
    }

    const nextErrors = errors + 1;
    setErrors(nextErrors);
    setShaking(true);
    if (shakeTimer.current !== null) window.clearTimeout(shakeTimer.current);
    shakeTimer.current = window.setTimeout(() => setShaking(false), 520);
    vibrate(90);
    if (nextErrors >= 5) {
      notify('Lima kali salah. Aku kasih jalan: kamu boleh minta tolong.');
    }
  };

  const setField = (field: 'day' | 'month' | 'year') => (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = digits(event.target.value, field === 'year' ? 4 : 2);
    setValues((prev) => ({ ...prev, [field]: next }));
    if (field === 'day' && next.length === 2) monthRef.current?.focus();
    if (field === 'month' && next.length === 2) yearRef.current?.focus();
  };

  const hint =
    errors > 0
      ? data.meta.hintAfterError[Math.min(errors - 1, data.meta.hintAfterError.length - 1)]
      : null;

  const ready = values.day.length > 0 && values.month.length > 0 && values.year.length > 0;
  const revealCode = `Tanggal jadianmu: ${data.meta.secretCode.day} / ${data.meta.secretCode.month} / ${data.meta.secretCode.year}`;

  return (
    <div className={`gate-screen${reducedMotion ? ' reduce-motion' : ''}`}>
      <div className="gate-stars" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="gate-controls">
        <MusicButton />
        <SettingsButton />
      </div>

      <div className="gate-content">
        <div className="gate-lock-wrap">
          <motion.div
            className="lock-halo"
            animate={shaking ? { scale: [1, 1.12, 1] } : { scale: 1 }}
            transition={{ duration: 0.22 }}
          />
          <div className={`gate-lock${shaking ? ' is-shaking' : ''}${opening ? ' is-opening' : ''}`} aria-hidden="true">
            {opening ? <LockOpen size={38} strokeWidth={1.6} /> : <Lock size={38} strokeWidth={1.6} />}
          </div>
        </div>

        <p className="gate-eyebrow">Sebuah kejutan untuk {data.meta.recipientFull}</p>
        <h1 className="gate-title">Tanggal apa yang bikin aku jadi milikmu?</h1>

        <form className="gate-form" onSubmit={submit} noValidate>
          <div className="gate-code" role="group" aria-label="Tanggal jadian, hari bulan tahun">
            <label className="code-field">
              <span>Hari</span>
              <input
                ref={dayRef}
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={2}
                value={values.day}
                onChange={setField('day')}
                aria-label="Hari tanggal jadian"
                placeholder="DD"
              />
            </label>
            <span className="code-slash" aria-hidden="true">/</span>
            <label className="code-field">
              <span>Bulan</span>
              <input
                ref={monthRef}
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={2}
                value={values.month}
                onChange={setField('month')}
                aria-label="Bulan tanggal jadian"
                placeholder="MM"
              />
            </label>
            <span className="code-slash" aria-hidden="true">/</span>
            <label className="code-field">
              <span>Tahun</span>
              <input
                ref={yearRef}
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={4}
                value={values.year}
                onChange={setField('year')}
                aria-label="Tahun tanggal jadian"
                placeholder="YYYY"
              />
            </label>
          </div>
          <button type="submit" className="primary-button gate-submit" disabled={opening || !ready}>
            {opening ? 'Membukukan…' : 'Buka gembok'}
          </button>
        </form>

        <AnimatePresence mode="wait">
          {hint && (
            <motion.p
              key={errors}
              className="gate-hint"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              role="status"
            >
              {hint}
            </motion.p>
          )}
        </AnimatePresence>

        {errors >= 5 && !surrenderOpen && (
          <button type="button" className="gate-surrender" onClick={handleSurrender}>
            {data.meta.surrenderButton}
          </button>
        )}

        <p className="gate-fine">
          Kode ini hanya kejutan, bukan keamanan. Kalau tidak hafal, minta yang tahu.
        </p>
      </div>

      <Modal
        open={surrenderOpen}
        onClose={() => setSurrenderOpen(false)}
        title="Bukti, jangan dipikirkan dulu"
      >
        <p className="gate-modal-text">Baik, aku bukain. Kamu sudah cukup berusaha.</p>
        <p className="gate-code-text">{revealCode}</p>
        <div className="modal-actions">
          <button
            type="button"
            className="primary-button"
            onClick={() => {
              setSurrenderOpen(false);
              release();
            }}
          >
            Bukain sekarang
          </button>
          <button type="button" className="secondary-button" onClick={() => setSurrenderOpen(false)}>
            Coba lagi
          </button>
        </div>
      </Modal>
    </div>
  );
}