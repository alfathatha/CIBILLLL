import { AnimatePresence, motion } from 'framer-motion';
import { Check, Heart, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import content from '../content/content.json';
import type { Content, QuizQuestion } from '../lib/types';
import { useExperience } from '../context/ExperienceContext';
import { playSfx } from '../lib/sound';
import { burst } from '../lib/confetti';
import { Reveal } from '../components/ui';

const data = content as Content;

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function shuffleQuestions(items: QuizQuestion[]): QuizQuestion[] {
  const correctSlots = shuffle([0, 1, 2, 3]);
  correctSlots.push(Math.floor(Math.random() * 4));
  return items.map((item, index) => {
    const correct = item.options.find((option) => option.correct) ?? item.options[0];
    const wrongOptions = shuffle(item.options.filter((option) => option !== correct));
    const options = [...wrongOptions];
    options.splice(correctSlots[index % correctSlots.length], 0, correct);
    return { ...item, options };
  });
}

export function Quiz() {
  const { completeQuiz, goTo } = useExperience();
  const sourceQuestions = data.meta.quiz.questions;
  const [shuffleKey, setShuffleKey] = useState(0);
  const questions = useMemo(() => shuffleQuestions(sourceQuestions), [sourceQuestions, shuffleKey]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  const question = questions[index];
  const choice = selected !== null ? question.options[selected] : null;
  const isCorrect = choice?.correct ?? false;
  const last = index === questions.length - 1;

  const choose = (optionIndex: number) => {
    if (selected !== null) return;
    setSelected(optionIndex);
    const option = question.options[optionIndex];
    playSfx(option.correct ? 'gift' : 'card');
    if (option.correct) burst({ x: 0.5, y: 0.3 }, 60);
  };

  const next = () => {
    if (selected === null) return;
    if (!last) {
      setIndex((prev) => prev + 1);
      setSelected(null);
      return;
    }
    setFinished(true);
    completeQuiz();
    burst({ x: 0.5, y: 0.45 }, 150);
  };

  const restart = () => {
    setIndex(0);
    setSelected(null);
    setFinished(false);
    setShuffleKey((key) => key + 1);
  };

  if (finished) {
    return (
      <section className="section quiz-section" aria-label="Hasil kuis">
        <Reveal className="quiz-result">
          <span className="result-badge"><Heart size={18} fill="currentColor" /></span>
          <p className="eyebrow">Bagian 6 · Hasil</p>
          <h2 className="display-serif">{data.meta.quiz.result}</h2>
          <p className="quiz-result-ending">{data.meta.quiz.ending}</p>
          <div className="quiz-result-actions">
            <button type="button" className="primary-button" onClick={() => goTo(6)}>
              Lanjut ke surat
            </button>
            <button type="button" className="secondary-button" onClick={restart}>
              <RotateCcw size={16} /> Main lagi
            </button>
          </div>
        </Reveal>
      </section>
    );
  }

  return (
    <section className="section quiz-section" aria-label="Kuis seberapa kenal kita">
      <Reveal className="section-head">
        <span className="eyebrow">Bagian 6 · Kuis</span>
        <h2 className="display-serif">{data.meta.quiz.title}</h2>
        <p className="section-desc">{data.meta.quiz.intro}</p>
      </Reveal>

      <div className="quiz-card">
        <div className="quiz-progress" aria-label={`Pertanyaan ${index + 1} dari ${questions.length}`}>
          {questions.map((_, step) => (
            <span
              key={step}
              className={`quiz-step${step === index ? ' active' : ''}${step < index ? ' passed' : ''}`}
            />
          ))}
          <span className="quiz-step-label">{index + 1} / {questions.length}</span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <h3 className="quiz-question">{question.prompt}</h3>

            <div className="quiz-options" role="group" aria-label="Pilihan jawaban">
              {question.options.map((option, optionIndex) => {
                const isSelected = selected === optionIndex;
                const isAnswer = selected !== null && option.correct;
                return (
                  <button
                    key={option.text}
                    type="button"
                    className={`quiz-option${isSelected ? ' is-selected' : ''}${isAnswer ? ' is-correct' : ''}`}
                    onClick={() => choose(optionIndex)}
                    disabled={selected !== null}
                    aria-pressed={isSelected}
                  >
                    <span className="quiz-option-letter">{String.fromCharCode(65 + optionIndex)}</span>
                    <span>{option.text}</span>
                    {isAnswer && <Check size={18} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>

            <AnimatePresence>
              {choice && (
                <motion.div
                  className={`quiz-feedback${isCorrect ? ' is-correct' : ''}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  <p>{choice.response}</p>
                  <button type="button" className="primary-button quiz-next" onClick={next}>
                    {last ? 'Lihat hasil' : 'Pertanyaan berikutnya'}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}