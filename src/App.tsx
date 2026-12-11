import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { useEffect, useRef } from 'react';
import content from './content/content.json';
import { setReducedMotion } from './lib/confetti';
import type { Content } from './lib/types';
import { useExperience, ExperienceProvider } from './context/ExperienceContext';
import { TopBar, ProgressDots, Toast, Modal } from './components/ui';
import { Gate } from './sections/Gate';
import { Opening } from './sections/Opening';
import { Gifts } from './sections/Gifts';
import { Timeline } from './sections/Timeline';
import { Cards } from './sections/Cards';
import { Quiz } from './sections/Quiz';
import { Letter } from './sections/Letter';
import { Finale } from './sections/Finale';

const data = content as Content;

function ExperienceInner() {
  const {
    section,
    gateUnlocked,
    next,
    secretOpen,
    setSecretOpen,
    revealSecret,
    reducedMotion,
  } = useExperience();

  const buffer = useRef('');

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key.length !== 1) return;
      buffer.current = (buffer.current + event.key.toLowerCase()).slice(-24);
      const matches = data.meta.easterEggWords.some((word) =>
        buffer.current.includes(word.toLowerCase()),
      );
      if (matches) {
        buffer.current = '';
        revealSecret();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [revealSecret]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [section]);

  useEffect(() => {
    setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  if (!gateUnlocked) {
    return (
      <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
        <Gate />
      </MotionConfig>
    );
  }

  const showSkip = section >= 1 && section <= 6;

  const renderSection = () => {
    switch (section) {
      case 1:
        return <Opening />;
      case 2:
        return <Gifts />;
      case 3:
        return <Timeline />;
      case 4:
        return <Cards />;
      case 5:
        return <Quiz />;
      case 6:
        return <Letter />;
      case 7:
        return <Finale />;
      default:
        return <Opening />;
    }
  };

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
    <div className={`stage${reducedMotion ? ' reduce-motion' : ''}`}>
      <TopBar showSkip={showSkip} onSkip={next} />
      <main className="main-content">
        <AnimatePresence mode="wait">
          <motion.div
            key={section}
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -16 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="section-wrapper"
          >
            {renderSection()}
          </motion.div>
        </AnimatePresence>
      </main>
      <ProgressDots />
      <Toast />

      <Modal
        open={secretOpen}
        onClose={() => setSecretOpen(false)}
        title={data.meta.easterSecret.title}
      >
        <div className="secret-dialog">
          <div className="secret-badge">
            <Sparkles size={24} />
          </div>
          <p className="secret-text">{data.meta.easterSecret.text}</p>
          <div className="secret-meta">
            <Heart size={16} fill="currentColor" />
            <span>— {data.meta.creatorName}</span>
          </div>
          <button
            type="button"
            className="primary-button"
            onClick={() => setSecretOpen(false)}
          >
            Tutup pesan rahasia
          </button>
        </div>
      </Modal>
    </div>
    </MotionConfig>
  );
}

export function App() {
  return (
    <div className="app-wrapper">
      <ExperienceProvider>
        <ExperienceInner />
      </ExperienceProvider>
    </div>
  );
}

export default App;