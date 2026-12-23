import { useState, useEffect, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import SaqyaAtmosphere from './SaqyaAtmosphere';
import IntroMessageSequence from './IntroMessageSequence';
import SaqyaLogoReveal from './SaqyaLogoReveal';
import '../../styles/intro.css';

export default function SaqyaIntro({ onFinish }) {
  const { t, i18n } = useTranslation();
  const isRtl = (i18n.language || 'ar').startsWith('ar');
  const SkipIcon = isRtl ? ChevronLeft : ChevronRight;

  // Always show intro when entering the app
  const [shouldShow, setShouldShow] = useState(true);

  // Check prefers-reduced-motion
  const reducedMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const [sceneOneActive, setSceneOneActive] = useState(false);
  const [messagesActive, setMessagesActive] = useState(false);
  const [logoRevealActive, setLogoRevealActive] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  // Complete and dismiss intro
  const handleComplete = useCallback(() => {
    setIsExiting(true);

    setTimeout(() => {
      setShouldShow(false);
      if (onFinish) onFinish();
    }, 600);
  }, [onFinish]);

  // Master timeline orchestration
  useEffect(() => {
    if (!shouldShow) return;

    if (reducedMotion) {
      setSceneOneActive(false);
      setMessagesActive(true);
      return;
    }

    // 1. Scene 01: Initial soft luminous green awakening
    setSceneOneActive(true);

    // 2. Scene 02 + 03: Messages sequence after gentle light sweep
    const msgTimer = setTimeout(() => {
      setSceneOneActive(false);
      setMessagesActive(true);
    }, 1300);

    return () => {
      clearTimeout(msgTimer);
    };
  }, [shouldShow, reducedMotion]);

  // When all messages complete -> trigger Scene 04 Logo reveal
  const handleMessagesDone = useCallback(() => {
    setMessagesActive(false);
    setLogoRevealActive(true);
  }, []);

  // When Logo reveal settles -> transition to dashboard
  const handleLogoSettled = useCallback(() => {
    const finishTimer = setTimeout(() => {
      handleComplete();
    }, 1600);

    return () => clearTimeout(finishTimer);
  }, [handleComplete]);

  // Skip button click handler
  const handleSkip = useCallback(() => {
    handleComplete();
  }, [handleComplete]);

  if (!shouldShow) return null;

  return (
    <div
      className={`saqya-intro ${isExiting ? 'saqya-intro--exiting' : ''}`}
      role="region"
      aria-label="SAQYA Introduction"
    >
      {/* Scene 02: Continuous Soothing Organic Green Atmospheric Motion */}
      <SaqyaAtmosphere
        isSceneOneActive={sceneOneActive}
        reducedMotion={reducedMotion}
      />

      {/* Prominent & Clear Skip Button */}
      <button
        type="button"
        className="saqya-intro__skip-btn"
        onClick={handleSkip}
        aria-label={t('intro.skip', isRtl ? 'تخطي' : (i18n.language === 'en' ? 'Skip' : 'Passer'))}
      >
        <span>{t('intro.skip', isRtl ? 'تخطي' : (i18n.language === 'en' ? 'Skip' : 'Passer'))}</span>
        <SkipIcon size={18} />
      </button>

      {/* Scene 03: Sequential Agricultural Messages (Longer comfortable reading duration) */}
      <IntroMessageSequence
        isActive={messagesActive}
        onComplete={handleMessagesDone}
        reducedMotion={reducedMotion}
      />

      {/* Scene 04: SAQYA Center Logo Reveal with Diamond Sparkle */}
      <SaqyaLogoReveal
        isActive={logoRevealActive}
        onSettle={handleLogoSettled}
        reducedMotion={reducedMotion}
      />
    </div>
  );
}
