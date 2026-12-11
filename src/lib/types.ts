export interface QuizOption {
  text: string;
  response: string;
  correct: boolean;
}

export interface QuizQuestion {
  prompt: string;
  options: QuizOption[];
}

export interface TimelineEntry {
  date: string;
  title: string;
  text: string;
  image: string;
  alt: string;
}

export interface Gift {
  title: string;
  message: string;
  image: string;
  alt: string;
  reveal?: string;
}

export interface Certificate {
  title: string;
  text: string;
}

export interface VoiceNote {
  src: string;
  title: string;
  durationLabel: string;
  maxSeconds: number;
}

export interface LetterContent {
  title: string;
  signature: string;
  text: string;
  wordCount: number;
  voiceNote: VoiceNote;
  video?: VoiceNote;
}

export interface Settings {
  music: boolean;
  sfx: boolean;
  vibration: boolean;
  motion: boolean;
}

export interface PersistedState {
  version: 1;
  gateUnlocked: boolean;
  section: number;
  favorites: number[];
  giftsOpen: number[];
  quizDone: boolean;
  letterFull: boolean;
  finaleDone: boolean;
  settings: Settings;
}

export interface Content {
  meta: {
    title: string;
    recipientFull: string;
    recipientShort: string;
    nickname: string;
    loveKutipan: string;
    birthYear: number;
    birthDate: string;
    birthDateISO: string;
    birthdayISO: string;
    birthdayTime: string;
    creatorName: string;
    creatorInitials: string;
    secretCode: { day: number; month: number; year: number };
    secretMessage: string;
    easterEggNameClicks: number;
    easterEggWords: string[];
    hintAfterError: string[];
    surrenderButton: string;
    letter: LetterContent;
    openings: string[];
    gifts: Record<string, Gift>;
    timeline: TimelineEntry[];
    reasons: string[];
    quiz: {
      title: string;
      intro: string;
      questions: QuizQuestion[];
      result: string;
      ending: string;
    };
    closing: {
      candleMessage: string;
      permissionMessage: string;
      permissionDenied: string;
      blowingLabel: string;
      blowingHint: string;
      blowingDone: string;
      celebrationTitle: string;
      celebrationText: string;
      finalLetterTitle: string;
      finalLetterText: string;
      thankYou: string;
      signature: string;
      signatureSub: string;
      saveCard: string;
      shareCard: string;
      bukaLagi: string;
      bukaLagiDescription: string;
      backToTop: string;
      copyText: string;
      copied: string;
      restart: string;
      messagePlaceholder: string;
      sendPrompt: string;
    };
    favorites: {
      title: string;
      empty: string;
      summary: string;
      download: string;
    };
    easterSecret: { title: string; text: string; hint: string };
    timelineNavigation: string;
    continueLabel: string;
    skipLabel: string;
    loading: string;
    footer: string;
  };
}

export const SECTION_LABELS = [
  'Gerbang',
  'Pembuka',
  'Tiga kado',
  'Foto',
  'Kartu sayang',
  'Kuis',
  'Surat',
  'Penutup',
] as const;