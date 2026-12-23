import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import SaqyaAtmosphere from '../../components/intro/SaqyaAtmosphere';
import AuthHeaderControls from '../../components/auth/AuthHeaderControls';
import AuthCard from '../../components/auth/AuthCard';
import { useAuth } from '../../contexts/AuthContext';
import '../../styles/auth.css';

export default function AuthPage({ onStartGuestTransition }) {
  const { t } = useTranslation();
  const { signInAsGuest } = useAuth();
  const [isOpeningApp, setIsOpeningApp] = useState(false);

  // Cinematic opening transition when entering as a guest
  // Zero button audio, smooth fade to black, and gradual reveal into app
  const handleGuestOpen = useCallback(() => {
    if (isOpeningApp) return;
    setIsOpeningApp(true);

    if (typeof onStartGuestTransition === 'function') {
      onStartGuestTransition(() => {
        signInAsGuest();
      });
    } else {
      signInAsGuest();
    }
  }, [isOpeningApp, onStartGuestTransition, signInAsGuest]);

  return (
    <div
      className={`auth-page ${isOpeningApp ? 'auth-page--opening' : ''}`}
      role="main"
    >
      {/* 
        The Continuous Organic Green Atmosphere Canvas
        Flowing quietly and smoothly behind the login/signup interface.
      */}
      <SaqyaAtmosphere />

      {/* Main Authentication Content */}
      <div
        className={`auth-page__content ${
          isOpeningApp ? 'auth-page__content--exiting' : ''
        }`}
      >
        {/* Top Control Bar: Theme & Language Switchers */}
        <div className="auth-page__top-bar">
          <AuthHeaderControls />
        </div>

        {/* Centered Authentication Card */}
        <div className="auth-page__card-container">
          <AuthCard onGuestOpen={handleGuestOpen} isOpeningApp={isOpeningApp} />
        </div>

        {/* Brand Tagline Footer */}
        <footer className="auth-page__footer">
          <p className="auth-page__tagline">
            {t('intro.tagline', 'Water Smart. Farm Smart.')}
          </p>
        </footer>
      </div>
    </div>
  );
}
