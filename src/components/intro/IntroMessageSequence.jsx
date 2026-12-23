import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export const MESSAGES_AR = [
  'كل قطرة ماء عندها قيمة',
  'نفهمو احتياجات التربة بذكاء',
  'نحددو فين خاص الأرض تسقى',
  'نحافظو على الماء لمستقبل أفضل',
];

export const MESSAGES_FR = [
  "Chaque goutte d'eau compte.",
  'Comprendre intelligemment les besoins du sol.',
  "Identifier les zones qui ont besoin d'eau.",
  "Préserver l'eau pour un avenir meilleur.",
];

export const MESSAGES_EN = [
  'Every drop of water counts.',
  'Intelligently understanding soil needs.',
  'Pinpointing zones that require water.',
  'Preserving water for a sustainable future.',
];

export default function IntroMessageSequence({
  isActive = false,
  onComplete,
  reducedMotion = false,
}) {
  const { i18n } = useTranslation();
  const lang = (i18n.language || 'ar').toLowerCase();
  const isAr = lang.startsWith('ar');
  const isEn = lang.startsWith('en');
  const messages = isAr ? MESSAGES_AR : (isEn ? MESSAGES_EN : MESSAGES_FR);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [stage, setStage] = useState('entering'); // entering | visible | exiting | done

  useEffect(() => {
    if (!isActive) return;

    let timeoutId;
    const durEnter = reducedMotion ? 250 : 550;
    // Messages stay comfortably longer (2.2 seconds) so the user can easily read and absorb them
    const durHold = reducedMotion ? 1200 : 2200;
    const durExit = reducedMotion ? 250 : 500;

    if (stage === 'entering') {
      timeoutId = setTimeout(() => {
        setStage('visible');
      }, durEnter);
    } else if (stage === 'visible') {
      timeoutId = setTimeout(() => {
        setStage('exiting');
      }, durHold);
    } else if (stage === 'exiting') {
      timeoutId = setTimeout(() => {
        if (currentIndex < messages.length - 1) {
          setCurrentIndex((prev) => prev + 1);
          setStage('entering');
        } else {
          setStage('done');
          if (onComplete) onComplete();
        }
      }, durExit);
    }

    return () => clearTimeout(timeoutId);
  }, [isActive, stage, currentIndex, messages.length, reducedMotion, onComplete]);

  if (!isActive || stage === 'done') return null;

  const currentText = messages[currentIndex] || '';

  return (
    <div className="intro-messages" aria-live="polite">
      <div
        key={`msg-${currentIndex}`}
        className={`intro-message intro-message--${stage} ${
          isAr ? 'intro-message--rtl' : 'intro-message--ltr'
        }`}
      >
        <span className="intro-message__pill">
          {currentIndex + 1} / {messages.length}
        </span>
        <h2 className="intro-message__text">{currentText}</h2>
      </div>
    </div>
  );
}
