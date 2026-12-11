import { motion } from 'framer-motion';
import {
  Flame,
  Download,
  Lock,
  MessageCircle,
  PartyPopper,
  RotateCcw,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import content from '../content/content.json';
import type { Content } from '../lib/types';
import { useExperience } from '../context/ExperienceContext';
import { playSfx } from '../lib/sound';
import { celebrate, burst } from '../lib/confetti';
import { downloadNode, copyToClipboard, shareOrCopy } from '../lib/download';
import { Modal } from '../components/ui';
import { SECTION_LABELS } from '../lib/types';

const data = content as Content;

type Phase = 'idle' | 'listening' | 'blowing' | 'extinguished';

export function Finale() {
  const {
    state,
    completeFinale,
    goTo,
    replayGate,
    resetAll,
    notify,
    age,
  } = useExperience();

  const [phase, setPhase] = useState<Phase>('idle');
  const [micError, setMicError] = useState(false);
  const [holding, setHolding] = useState(false);
  const [holdKey, setHoldKey] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [messageOpen, setMessageOpen] = useState(false);
  const [message, setMessage] = useState(
    `Hai Cibil, selamat ulang tahun ke-${age}! Kamu adalah bagian yang membuat hari biasa terasa hangat.`,
  );
  const [saving, setSaving] = useState(false);

  const phaseRef = useRef<Phase>('idle');
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataRef = useRef<Float32Array | null>(null);
  const loudSinceRef = useRef<number | null>(null);
  const holdTimer = useRef<number | null>(null);
  const pressStart = useRef(0);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(() => undefined);
      }
      if (holdTimer.current !== null) window.clearTimeout(holdTimer.current);
    };
  }, []);

  const stopMic = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => undefined);
    }
    audioContextRef.current = null;
    analyserRef.current = null;
    dataRef.current = null;
    loudSinceRef.current = null;
  }, []);

  const extinguish = useCallback(() => {
    if (phaseRef.current === 'extinguished') return;
    phaseRef.current = 'extinguished';
    stopMic();
    setPhase('extinguished');
    completeFinale();
    playSfx('blow');
    celebrate();
  }, [stopMic, completeFinale]);

  const startListening = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicError(true);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) {
        setMicError(true);
        return;
      }
      const context = new AudioCtor();
      await context.resume();
      const source = context.createMediaStreamSource(stream);
      const analyser = context.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      streamRef.current = stream;
      audioContextRef.current = context;
      analyserRef.current = analyser;
      dataRef.current = new Float32Array(analyser.fftSize);
      setMicError(false);
      setPhase('listening');
    } catch {
      stopMic();
      setMicError(true);
      setPhase('idle');
    }
  }, [stopMic]);

  const handleBlow = useCallback(async () => {
    if (phase !== 'idle') return;
    setMicError(false);
    await startListening();
  }, [phase, startListening]);

  useEffect(() => {
    if (phase !== 'listening' && phase !== 'blowing') return;
    let frame = 0;
    const loop = () => {
      const analyser = analyserRef.current;
      const data = dataRef.current;
      if (!analyser || !data) {
        frame = window.requestAnimationFrame(loop);
        return;
      }
      analyser.getFloatTimeDomainData(data as Float32Array<ArrayBuffer>);
      let sum = 0;
      for (let i = 0; i < data.length; i += 1) sum += data[i] * data[i];
      const rms = Math.sqrt(sum / data.length);
      if (rms > 0.055) {
        if (phaseRef.current === 'listening') setPhase('blowing');
        if (loudSinceRef.current === null) loudSinceRef.current = performance.now();
        else if (performance.now() - loudSinceRef.current > 450) {
          extinguish();
          return;
        }
      } else {
        loudSinceRef.current = null;
        if (phaseRef.current === 'blowing') setPhase('listening');
      }
      frame = window.requestAnimationFrame(loop);
    };
    frame = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(frame);
  }, [phase, extinguish]);

  const cancelHold = useCallback(() => {
    if (holdTimer.current !== null) window.clearTimeout(holdTimer.current);
    holdTimer.current = null;
    setHolding(false);
  }, []);

  const startHold = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (phase !== 'idle') return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    pressStart.current = performance.now();
    setHolding(true);
    setHoldKey((key) => key + 1);
    if (holdTimer.current !== null) window.clearTimeout(holdTimer.current);
    holdTimer.current = window.setTimeout(() => extinguish(), 2000);
  };

  const endHold = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (holdTimer.current !== null) window.clearTimeout(holdTimer.current);
    holdTimer.current = null;
    setHolding(false);
    const held = performance.now() - pressStart.current;
    if (held < 350 && phase === 'idle') void handleBlow();
  };

  const triggerHold = useCallback(() => {
    if (phase !== 'idle') return;
    setHolding(true);
    setHoldKey((key) => key + 1);
    if (holdTimer.current !== null) window.clearTimeout(holdTimer.current);
    holdTimer.current = window.setTimeout(() => extinguish(), 2000);
  }, [phase, extinguish]);

  const saveCard = async () => {
    if (!cardRef.current || saving) return;
    setSaving(true);
    try {
      await downloadNode(cardRef.current, 'kartu-ucapan-nabila.png');
      notify('Kartu ucapan disimpan.');
    } catch {
      notify('Kartu belum bisa disimpan di perangkat ini.');
    } finally {
      setSaving(false);
    }
  };

  const shareCard = async () => {
    const result = await shareOrCopy(
      'Untuk Cibil',
      `${data.meta.closing.celebrationTitle}\n${data.meta.closing.finalLetterText}\n— ${data.meta.closing.signature}`,
    );
    if (result === 'shared') notify('Ucapan dibagikan.');
    else if (result === 'copied') notify('Teks ucapan disalin.');
    else notify('Tidak bisa membagikan di perangkat ini.');
  };

  const copyMessage = async () => {
    const ok = await copyToClipboard(message);
    notify(ok ? 'Pesan disalin.' : 'Gagal menyalin pesan.');
  };

  const handleReset = () => {
    if (window.confirm('Mulai dari awal? Semua posisi, kado, favorit, dan pengaturan akan dihapus.')) {
      resetAll();
      setMenuOpen(false);
    }
  };

  return (
    <>
      <section className="section finale-section" aria-label="Tiup lilin dan penutup">
        {state.finaleDone || phase === 'extinguished' ? (
          <div className="finale-done">
            <div className="celebration">
              <motion.span
                className="celebration-spark"
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.1, type: 'spring', stiffness: 180, damping: 14 }}
              >
                <PartyPopper size={28} />
              </motion.span>
              <p className="eyebrow">Bagian 8 · Penutup</p>
              <h2>{data.meta.closing.celebrationTitle}</h2>
              <p>{data.meta.closing.celebrationText}</p>
            </div>

            <div className="finale-card">
              <h3>{data.meta.closing.finalLetterTitle}</h3>
              <p>{data.meta.closing.finalLetterText}</p>
              <div className="signature">{data.meta.closing.signature}</div>
              <p className="finale-date">
                {age} tahun · {data.meta.birthDate} · {data.meta.creatorName}
              </p>
            </div>

            <div className="finale-actions">
              <button type="button" className="primary-button" onClick={saveCard} disabled={saving}>
                <Download size={17} /> {saving ? 'Menyiapkan…' : data.meta.closing.saveCard}
              </button>
              <button type="button" className="secondary-button" onClick={shareCard}>
                <Share2 size={16} /> {data.meta.closing.shareCard}
              </button>
              <button type="button" className="secondary-button" onClick={() => setMessageOpen(true)}>
                <MessageCircle size={16} /> Balas untuk dia
              </button>
            </div>

            <div className="finale-actions">
              <button
                type="button"
                className="primary-button"
                onClick={() => setMenuOpen(true)}
              >
                <Sparkles size={17} /> {data.meta.closing.bukaLagi}
              </button>
            </div>

            <div className="finale-footer">
              <p>{data.meta.footer}</p>
              <button type="button" className="text-button" onClick={handleReset}>
                <RotateCcw size={14} /> Mulai dari awal
              </button>
            </div>

            <div className="download-card" ref={cardRef} aria-hidden="true">
              <div className="download-card-inner">
                <span className="download-year">{data.meta.birthDate}</span>
                <h2>
                  Selamat ulang tahun,
                  <br />
                  {data.meta.recipientFull}
                </h2>
                <p>{data.meta.closing.finalLetterText}</p>
                <div className="download-star">✦ ✦ ✦</div>
                <div className="download-signature">{data.meta.closing.signature}</div>
                <p className="download-age">{age} tahun</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="finale-idle">
            <div className="finale-heading">
              <span className="eyebrow">Bagian 8 · Penutup</span>
              <h2 className="display-serif">Tiup lilinnya</h2>
              <p className="finale-sub">{data.meta.closing.candleMessage}</p>
            </div>

            <div className="candle-stage">
              <div
                className={`cake${holding ? ' is-holding' : ''}${phase === 'blowing' ? ' is-blowing' : ''}`}
                onPointerDown={startHold}
                onPointerUp={endHold}
                onPointerCancel={cancelHold}
                onPointerLeave={(event) => {
                  if (event.buttons > 0) cancelHold();
                }}
                role="button"
                tabIndex={0}
                aria-label="Kue bertuliskan lilin. Tekan atau tahan untuk tiup."
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    void handleBlow();
                  }
                }}
              >
                <div className={`candle-glow ${phase !== 'idle' ? 'out' : ''}`} aria-hidden="true" />
                <div className="candles" style={{ '--candle-w': age > 12 ? '7px' : '10px' } as CSSProperties}>
                  <span className="sr-only">{age} lilin</span>
                  {Array.from({ length: Math.max(1, age) }).map((_, index) => (
                    <div className="cake-candle" key={index}>
                      <span className="candle-wick" />
                      <span className="candle-flame" />
                    </div>
                  ))}
                </div>
                <div className="cake-plate" aria-hidden="true" />
                <div className="cake-body" aria-hidden="true">
                  <span className="cake-age">{age}</span>
                  <div className="cake-icing" />
                  <div className="cake-layer" />
                </div>
                {holding && <div className="hold-progress"><span key={holdKey} /></div>}
                {phase === 'listening' && <div className="blow-ring" aria-hidden="true" />}
                {phase === 'blowing' && <div className="blow-ring" aria-hidden="true" />}
              </div>
            </div>

            <div className="blow-instruction">
              {phase === 'listening' || phase === 'blowing' ? (
                <>
                  <p className="wishing">
                    {phase === 'listening' ? data.meta.closing.blowingHint : data.meta.closing.blowingDone}
                  </p>
                  <div className="blow-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => {
                        stopMic();
                        setPhase('idle');
                        setMicError(false);
                      }}
                    >
                      <X size={16} /> Batal
                    </button>
                  </div>
                </>
              ) : micError ? (
                <>
                  <p>{data.meta.closing.permissionDenied}</p>
                  <div className="blow-actions">
                    <button type="button" className="secondary-button" onClick={triggerHold}>
                      <Flame size={16} /> Tahan lilin 2 detik
                    </button>
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => {
                        setMicError(false);
                        void handleBlow();
                      }}
                    >
                      Coba pakai mikrofon lagi
                    </button>
                  </div>
                  <p className="mic-hint">Atau tekan dan tahan kue selama 2 detik.</p>
                </>
              ) : (
                <>
                  <p>{data.meta.closing.permissionMessage}</p>
                  <div className="blow-actions">
                    <button type="button" className="primary-button" onClick={() => void handleBlow()}>
                      <Flame size={17} /> {data.meta.closing.blowingLabel}
                    </button>
                  </div>
                  <p className="mic-hint">Atau tekan dan tahan kue selama 2 detik tanpa mikrofon.</p>
                </>
              )}
            </div>

            <div className="download-card" ref={cardRef} aria-hidden="true">
              <div className="download-card-inner">
                <span className="download-year">{data.meta.birthDate}</span>
                <h2>
                  Selamat ulang tahun,
                  <br />
                  {data.meta.recipientFull}
                </h2>
                <p>{data.meta.closing.finalLetterText}</p>
                <div className="download-star">✦ ✦ ✦</div>
                <div className="download-signature">{data.meta.closing.signature}</div>
                <p className="download-age">{age} tahun</p>
              </div>
            </div>
          </div>
        )}
      </section>

      <Modal
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        title={data.meta.closing.bukaLagi}
      >
        <p className="buka-lagi-intro">{data.meta.closing.bukaLagiDescription}</p>
        <div className="buka-lagi-grid">
          {SECTION_LABELS.slice(1).map((label, index) => {
            const target = index + 1;
            const available = state.finaleDone || target <= state.section;
            return (
              <button
                key={label}
                type="button"
                className={`buka-lagi-item${available ? '' : ' unavailable'}`}
                disabled={!available}
                onClick={() => {
                  setMenuOpen(false);
                  goTo(target);
                }}
              >
                {target === state.section && <span className="buka-lagi-current">Baru</span>}
                {label}
              </button>
            );
          })}
        </div>
        <div className="modal-actions">
          <button type="button" className="secondary-button" onClick={replayGate}>
            <Lock size={16} /> Buka dari gerbang
          </button>
          <button type="button" className="reset-link" onClick={handleReset}>
            <RotateCcw size={15} /> Mulai dari awal
          </button>
        </div>
      </Modal>

      <Modal
        open={messageOpen}
        onClose={() => setMessageOpen(false)}
        title={data.meta.closing.sendPrompt}
      >
        <p className="message-prompt">
          Boleh kirim balasan? Pesan ini sudah terisi, boleh diubah atau dipakai apa adanya.
        </p>
        <label className="message-label" htmlFor="balance-message">
          Pesan untuk Cibil
        </label>
        <textarea
          id="balance-message"
          className="message-textarea"
          rows={4}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
        <div className="modal-actions">
          <button type="button" className="secondary-button" onClick={copyMessage}>
            Salin pesan
          </button>
          <a
            className="primary-button"
            href={`https://wa.me/?text=${encodeURIComponent(message)}`}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={17} /> Kirim lewat WhatsApp
          </a>
        </div>
      </Modal>
    </>
  );
}