import { useTranslation } from 'react-i18next';

export default function AuthFormTabs({ activeTab, onTabChange }) {
  const { t, i18n } = useTranslation();
  const lang = (i18n.language || 'ar').toLowerCase();
  const isAr = lang.startsWith('ar');
  const isEn = lang.startsWith('en');

  const loginLabel = isAr ? 'تسجيل الدخول' : (isEn ? 'Login' : 'Connexion');
  const signupLabel = isAr ? 'إنشاء حساب' : (isEn ? 'Sign Up' : 'Inscription');

  return (
    <div className="auth-form-tabs" role="tablist" aria-label={t('auth.title', 'المصادقة')}>
      <button
        type="button"
        role="tab"
        id="tab-login"
        aria-selected={activeTab === 'login'}
        aria-controls="panel-login"
        className={`auth-form-tabs__btn ${
          activeTab === 'login' ? 'auth-form-tabs__btn--active' : ''
        }`}
        onClick={() => onTabChange('login')}
      >
        {loginLabel}
      </button>

      <button
        type="button"
        role="tab"
        id="tab-signup"
        aria-selected={activeTab === 'signup'}
        aria-controls="panel-signup"
        className={`auth-form-tabs__btn ${
          activeTab === 'signup' ? 'auth-form-tabs__btn--active' : ''
        }`}
        onClick={() => onTabChange('signup')}
      >
        {signupLabel}
      </button>
    </div>
  );
}
