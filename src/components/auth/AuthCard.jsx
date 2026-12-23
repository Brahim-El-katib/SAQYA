import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import AuthFormTabs from './AuthFormTabs';
import LoginForm from './LoginForm';
import SignupForm from './SignupForm';
import ForgotPasswordForm from './ForgotPasswordForm';

export default function AuthCard({ onGuestOpen, isOpeningApp }) {
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState('login'); // 'login' | 'signup' | 'forgot'
  const isAr = (i18n.language || 'ar').startsWith('ar');

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  return (
    <div className="auth-card" role="region" aria-label={t('auth.title', 'المصادقة')}>
      {/* Brand Header */}
      <div className="auth-card__brand">
        <div className="auth-card__logo-wrapper">
          <svg
            className="auth-card__logo-svg"
            viewBox="0 0 200 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M100 22 C100 22, 42 98, 42 138 C42 170, 68 194, 100 194 C132 194, 158 170, 158 138 C158 98, 100 22, 100 22 Z"
              fill="url(#authLogoGrad)"
            />
            <path
              d="M100 48 C100 48, 62 108, 62 138 C62 160, 78 176, 100 176 C122 176, 138 160, 138 138 C138 108, 100 48, 100 48 Z"
              fill="url(#authInnerGrad)"
              opacity="0.85"
            />
            <path
              d="M74 125 C82 105, 98 90, 100 88 C99 96, 96 118, 114 132 C124 140, 128 152, 122 162"
              stroke="#A8E6B8"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
            <defs>
              <linearGradient id="authLogoGrad" x1="100" y1="22" x2="100" y2="194" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#4AE3B5" />
                <stop offset="45%" stopColor="#2D8F6F" />
                <stop offset="100%" stopColor="#1B4D3E" />
              </linearGradient>
              <linearGradient id="authInnerGrad" x1="100" y1="48" x2="100" y2="176" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#80E9BA" />
                <stop offset="100%" stopColor="#256B53" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <div className="auth-card__brand-text">
          <span className="auth-card__brand-title">SAQYA</span>
          <span className="auth-card__brand-subtitle">سقيا</span>
        </div>
      </div>

      {/* Form Navigation Tabs (only shown on login or signup) */}
      {activeTab !== 'forgot' && (
        <AuthFormTabs activeTab={activeTab} onTabChange={handleTabChange} />
      )}

      {/* Animated Form Panels */}
      <div className="auth-card__body">
        {activeTab === 'login' && (
          <LoginForm
            onSwitchToSignup={() => setActiveTab('signup')}
            onForgotPassword={() => setActiveTab('forgot')}
            onGuestOpen={onGuestOpen}
            isOpeningApp={isOpeningApp}
          />
        )}

        {activeTab === 'signup' && (
          <SignupForm
            onSwitchToLogin={() => setActiveTab('login')}
            onGuestOpen={onGuestOpen}
            isOpeningApp={isOpeningApp}
          />
        )}

        {activeTab === 'forgot' && (
          <ForgotPasswordForm onBackToLogin={() => setActiveTab('login')} />
        )}
      </div>
    </div>
  );
}
