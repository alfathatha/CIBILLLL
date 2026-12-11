import { AnimatePresence, motion } from 'framer-motion';
import { Gift as GiftIcon, Heart, Sparkles, Smartphone, HandMetal } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import content from '../content/content.json';
import type { Content, Gift as GiftData } from '../lib/types';
import { useExperience } from '../context/ExperienceContext';
import { useShakeDetector, useVibration } from '../lib/hooks';
import { playSfx } from '../lib/sound';
import { burst } from '../lib/confetti';
import { Reveal } from '../components/ui';
import { asset } from '../lib/asset';

const data = content as Content;

function GiftCard({
  gift,
  opened,
  onOpen,
  type,
}: {
  gift: GiftData;
  opened: boolean;
  onOpen: () => void;
  type: 'tap' | 'shake' | 'hold';
}) {
  const [holding, setHolding] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const holdStart = useRef(0);
  const holdTimer = useRef<number | null>(null);
  const { state } = useExperience();
  const vibrate = useVibration(state.settings.vibration);

  const startHold = () => {
    if (opened || type !== 'hold') return;
    setHolding(true);
    holdStart.current = Date.now();
    vibrate(40);
    holdTimer.current = window.setInterval(() => {
      const elapsed = Date.now() - holdStart.current;
      const progress = Math.min(1, elapsed / 850);
      setHoldProgress(progress);
      if (progress >= 1) {
        if (holdTimer.current !== null) window.clearInterval(holdTimer.current);
        setHolding(false);
        setHoldProgress(0);
        onOpen();
      }
    }, 40);
  };

  const cancelHold = () => {
    if (holdTimer.current !== null) window.clearInterval(holdTimer.current);
    setHolding(false);
    setHoldProgress(0);
  };

  const hintLabel =
    type === 'tap'
      ? 'Ketuk sekali untuk membuka'
      : type === 'shake'
        ? 'Goyang ponselmu atau ketuk'
        : 'Tahan selama satu detik lalu lepas';

  return (
    <div className={`gift-card gift-type-${type}${opened ? ' is-opened' : ''}`}>
      <div className="gift-box-stage">
        {!opened ? (
          <button
            type="button"
            className="gift-closed-button"
            onClick={type !== 'hold' ? onOpen : undefined}
            onPointerDown={type === 'hold' ? startHold : undefined}
            onPointerUp={type === 'hold' ? cancelHold : undefined}
            onPointerLeave={type === 'hold' ? cancelHold : undefined}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onOpen();
              }
            }}
            aria-label={`${gift.title}, belum dibuka. ${hintLabel}`}
          >
            <div className="gift-box-illu">
              <span className="gift-ribbon-vertical" />
              <span className="gift-ribbon-horizontal" />
              <span className="gift-lid" />
              <span className="gift-bow" />
            </div>
            <span className="gift-type-icon">
              {type === 'tap' && <Sparkles size={18} />}
              {type === 'shake' && <Smartphone size={18} />}
              {type === 'hold' && <HandMetal size={18} />}
            </span>
            <span className="gift-action-hint">{hintLabel}</span>
            {type === 'hold' && holding && (
              <div className="gift-hold-meter">
                <span style={{ width: `${Math.round(holdProgress * 100)}%` }} />
              </div>
            )}
          </button>
        ) : (
          <motion.div
            className="gift-opened"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
          >
            <div className="gift-ribbon-tag">
              <Heart size={14} fill="currentColor" /> Terbuka
            </div>
            {gift.image && (
              <div className="gift-photo-frame">
                <img src={asset(gift.image)} alt={gift.alt || gift.title} loading="lazy" />
              </div>
            )}
            <h4>{gift.title}</h4>
            <p className="gift-message">{gift.message}</p>
            {gift.reveal && <p className="gift-secret">{gift.reveal}</p>}
          </motion.div>
        )}
      </div>
    </div>
  );
}

export function Gifts() {
  const { state, openGift, notify } = useExperience();
  const opened = state.giftsOpen;
  const vibrate = useVibration(state.settings.vibration);

  const giftsList: Array<{ key: string; type: 'tap' | 'shake' | 'hold'; data: GiftData }> = [
    { key: 'gift1', type: 'tap', data: data.meta.gifts.gift1 },
    { key: 'gift2', type: 'shake', data: data.meta.gifts.gift2 },
    { key: 'gift3', type: 'hold', data: data.meta.gifts.gift3 },
  ];

  const handleOpen = useCallback(
    (index: number) => {
      if (opened.includes(index)) return;
      openGift(index);
      playSfx('gift');
      burst({ x: 0.5, y: 0.5 }, 90);
      vibrate([40, 60]);
      notify(`Kado ${index + 1} terbuka.`);
    },
    [opened, openGift, vibrate, notify],
  );

  useShakeDetector(
    !opened.includes(1),
    () => {
      handleOpen(1);
    },
    16,
  );

  const allOpen = opened.length >= 3;

  return (
    <section className="section gifts-section" aria-label="Tiga kado digital">
      <Reveal className="section-head">
        <span className="eyebrow">Bagian 3 · Kado digital</span>
        <h2 className="display-serif">Tiga kado kecil yang tidak butuh dibungkus kertas</h2>
        <p className="section-desc">
          Masing-masing punya cara sendiri untuk dibuka. Coba satu per satu dengan sabar.
        </p>
      </Reveal>

      <div className="gifts-grid">
        {giftsList.map((item, index) => (
          <Reveal key={item.key} delay={index * 0.12}>
            <GiftCard
              gift={item.data}
              opened={opened.includes(index)}
              onOpen={() => handleOpen(index)}
              type={item.type}
            />
          </Reveal>
        ))}
      </div>

      <AnimatePresence>
        {allOpen && (
          <motion.div
            className="gifts-complete"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <GiftIcon size={24} aria-hidden="true" />
            <p>Tiga kado sudah kamu pegang. Sekarang kita lihat perjalanan panjang di baliknya.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}