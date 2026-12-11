import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import content from '../content/content.json';
import type { Content, PersistedState, Settings } from '../lib/types';
import { ageAt } from '../lib/date';
import { createDefaultState, clearState, loadState, saveState } from '../lib/storage';
import { pauseMusic, setMusicEnabled, setSfxEnabled } from '../lib/sound';
import { useMediaQuery } from '../lib/hooks';

const data = content as Content;

interface ExperienceValue {
  state: PersistedState;
  section: number;
  gateUnlocked: boolean;
  canNavigate: (index: number) => boolean;
  goTo: (index: number) => void;
  next: () => void;
  unlockGate: () => void;
  replayGate: () => void;
  openGift: (index: number) => void;
  toggleFavorite: (index: number) => void;
  completeQuiz: () => void;
  completeLetter: () => void;
  completeFinale: () => void;
  updateSettings: (patch: Partial<Settings>) => void;
  resetAll: () => void;
  notify: (message: string) => void;
  toast: string | null;
  secretOpen: boolean;
  setSecretOpen: (open: boolean) => void;
  revealSecret: () => void;
  reducedMotion: boolean;
  age: number;
  creatorName: string;
}

const ExperienceContext = createContext<ExperienceValue | null>(null);

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [toast, setToast] = useState<string | null>(null);
  const [secretOpen, setSecretOpen] = useState(false);
  const systemReduce = useMediaQuery('(prefers-reduced-motion: reduce)');
  const reducedMotion = systemReduce || state.settings.motion;

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    setSfxEnabled(state.settings.sfx);
  }, [state.settings.sfx]);

  useEffect(() => {
    setMusicEnabled(state.settings.music);
  }, [state.settings.music]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(id);
  }, [toast]);

  const goTo = useCallback((index: number) => {
    setState((prev) => {
      const clamped = Math.max(0, Math.min(7, Math.floor(index)));
      if (clamped === prev.section) return prev;
      if (clamped > prev.section + 1 && !prev.finaleDone) return prev;
      return { ...prev, section: clamped };
    });
  }, []);

  const next = useCallback(() => {
    setState((prev) => ({ ...prev, section: Math.min(7, prev.section + 1) }));
  }, []);

  const unlockGate = useCallback(() => {
    setState((prev) => ({ ...prev, gateUnlocked: true, section: 1 }));
  }, []);

  const replayGate = useCallback(() => {
    setState((prev) => ({ ...prev, gateUnlocked: false, section: 0 }));
  }, []);

  const openGift = useCallback((index: number) => {
    setState((prev) => {
      if (prev.giftsOpen.includes(index)) return prev;
      return { ...prev, giftsOpen: [...prev.giftsOpen, index] };
    });
  }, []);

  const toggleFavorite = useCallback((index: number) => {
    setState((prev) => {
      const isFavorite = prev.favorites.includes(index);
      const favorites = isFavorite
        ? prev.favorites.filter((item) => item !== index)
        : [...prev.favorites, index];
      return { ...prev, favorites };
    });
  }, []);

  const completeQuiz = useCallback(() => {
    setState((prev) => (prev.quizDone ? prev : { ...prev, quizDone: true }));
  }, []);

  const completeLetter = useCallback(() => {
    setState((prev) => (prev.letterFull ? prev : { ...prev, letterFull: true }));
  }, []);

  const completeFinale = useCallback(() => {
    setState((prev) => (prev.finaleDone ? prev : { ...prev, finaleDone: true }));
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  }, []);

  const resetAll = useCallback(() => {
    clearState();
    setState(createDefaultState());
    setSecretOpen(false);
    pauseMusic();
    window.scrollTo({ top: 0 });
  }, []);

  const notify = useCallback((message: string) => setToast(message), []);

  const revealSecret = useCallback(() => setSecretOpen(true), []);

  const canNavigate = useCallback(
    (index: number) => state.finaleDone || index <= state.section,
    [state.finaleDone, state.section],
  );

  const value = useMemo<ExperienceValue>(
    () => ({
      state,
      section: state.section,
      gateUnlocked: state.gateUnlocked,
      canNavigate,
      goTo,
      next,
      unlockGate,
      replayGate,
      openGift,
      toggleFavorite,
      completeQuiz,
      completeLetter,
      completeFinale,
      updateSettings,
      resetAll,
      notify,
      toast,
      secretOpen,
      setSecretOpen,
      revealSecret,
      reducedMotion,
      age: ageAt(),
      creatorName: data.meta.creatorName,
    }),
    [
      state,
      canNavigate,
      goTo,
      next,
      unlockGate,
      replayGate,
      openGift,
      toggleFavorite,
      completeQuiz,
      completeLetter,
      completeFinale,
      updateSettings,
      resetAll,
      notify,
      toast,
      secretOpen,
      revealSecret,
      reducedMotion,
    ],
  );

  return <ExperienceContext.Provider value={value}>{children}</ExperienceContext.Provider>;
}

export function useExperience(): ExperienceValue {
  const ctx = useContext(ExperienceContext);
  if (!ctx) throw new Error('useExperience must be used inside ExperienceProvider');
  return ctx;
}