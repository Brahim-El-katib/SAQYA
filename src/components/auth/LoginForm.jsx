import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Mail, Lock, Eye, EyeOff, AlertCircle, Loader2, Compass } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function LoginForm({
  onSwitchToSignup,
  onForgotPassword,
  onGuestOpen,
  isOpeningApp = false,
}) {
  const { t, i18n } = useTranslation();
  const { signIn, signInAsGuest, isConfigured } = useAuth();
  const lang = (i18n.language || 'ar').toLowerCase();
  const isAr = lang.startsWith('ar');
  const isEn = lang.startsWith('en');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    if (!email.trim()) {
      setErrorMsg(t('auth.emailRequired', 'البريد الإلكتروني مطلوب.'));
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMsg(t('auth.validEmail', 'يرجى إدخال بريد إلكتروني صحيح.'));
      return false;
    }
    if (!password) {
      setErrorMsg(isAr ? 'يرجى إدخال كلمة المرور.' : (isEn ? 'Please enter your password.' : 'Veuillez saisir votre mot de passe.'));
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!validate()) return;

    setIsSubmitting(true);

    try {
      const { error } = await signIn({ email, password });
      if (error) {
        if (
          error.message === 'Invalid login credentials' ||
          error.message === 'auth.invalidCredentials' ||
          error.message?.includes('invalid')
        ) {
          setErrorMsg(
            isAr
              ? 'بيانات الدخول غير صحيحة. يرجى التحقق من البريد وكلمة المرور.'
              : isEn
              ? 'Invalid email or password. Please verify your credentials.'
              : 'Identifiants incorrects. Veuillez vérifier votre e-mail et mot de passe.'
          );
        } else if (error.message === 'Email not confirmed') {
          setErrorMsg(
            isAr
              ? 'يرجى تأكيد بريدك الإلكتروني أولاً قبل تسجيل الدخول.'
              : (isEn
                  ? 'Please confirm your email address before signing in.'
                  : 'Veuillez confirmer votre adresse e-mail avant de vous connecter.')
          );
        } else {
          setErrorMsg(error.message || t('auth.loginError', 'فشل تسجيل الدخول. يرجى التحقق من بياناتك.'));
        }
      }
    } catch (err) {
      setErrorMsg(err.message || t('auth.loginError', 'حدث خطأ غير متوقع. حاول مرة أخرى.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      id="panel-login"
      role="tabpanel"
      aria-labelledby="tab-login"
      className="auth-form"
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="auth-form__header">
        <h2 className="auth-form__title">
          {isAr ? 'مرحباً بك في سقيا' : (isEn ? 'Welcome to SAQYA' : 'Bienvenue sur SAQYA')}
        </h2>
        <p className="auth-form__subtitle">
          {isAr
            ? 'سجل دخولك للوصول إلى مساحتك الزراعية الذكية'
            : (isEn
                ? 'Sign in to access your smart agricultural workspace.'
                : 'Connectez-vous pour accéder à votre espace.')}
        </p>
      </div>

      {errorMsg && (
        <div className="auth-form__alert auth-form__alert--error" role="alert">
          <AlertCircle size={16} className="auth-form__alert-icon" />
          <span className="auth-form__alert-text">{errorMsg}</span>
        </div>
      )}

      {/* Email input */}
      <div className="auth-field">
        <label htmlFor="login-email" className="auth-field__label">
          {t('auth.email', 'البريد الإلكتروني')}
        </label>
        <div className="auth-input-wrapper">
          <span className="auth-input-icon auth-input-icon--start">
            <Mail size={17} />
          </span>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            className="auth-input"
            placeholder={t('auth.emailPlaceholder', 'name@example.com')}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isSubmitting}
            dir="ltr"
          />
        </div>
      </div>

      {/* Password input */}
      <div className="auth-field">
        <div className="auth-field__label-row">
          <label htmlFor="login-password" className="auth-field__label">
            {t('auth.password', 'كلمة المرور')}
          </label>
          <button
            type="button"
            className="auth-link auth-link--subtle"
            onClick={onForgotPassword}
            disabled={isSubmitting}
          >
            {isAr ? 'نسيت كلمة المرور؟' : (isEn ? 'Forgot password?' : 'Mot de passe oublié ?')}
          </button>
        </div>
        <div className="auth-input-wrapper">
          <span className="auth-input-icon auth-input-icon--start">
            <Lock size={17} />
          </span>
          <input
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            className="auth-input"
            placeholder={t('auth.passwordPlaceholder', '••••••••')}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isSubmitting}
          />
          <button
            type="button"
            className="auth-input-icon-btn auth-input-icon--end"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={
              showPassword
                ? t('auth.hidePassword', 'إخفاء كلمة المرور')
                : t('auth.showPassword', 'إظهار كلمة المرور')
            }
            tabIndex={0}
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        className="auth-submit-btn"
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <>
            <Loader2 size={18} className="auth-spinner" />
            <span>{t('auth.signingIn', 'جاري تسجيل الدخول...')}</span>
          </>
        ) : (
          <span>{isAr ? 'تسجيل الدخول' : (isEn ? 'Log In' : 'Se connecter')}</span>
        )}
      </button>

      {/* Divider */}
      <div className="auth-divider" aria-hidden="true">
        <span className="auth-divider__line" />
        <span className="auth-divider__text">{t('auth.or', isAr ? 'أو' : (isEn ? 'or' : 'ou'))}</span>
        <span className="auth-divider__line" />
      </div>

      {/* Guest Explorer Button */}
      <button
        type="button"
        className={`auth-guest-btn ${isOpeningApp ? 'auth-guest-btn--opening' : ''}`}
        onClick={onGuestOpen || signInAsGuest}
        disabled={isSubmitting || isOpeningApp}
      >
        <Compass size={17} className={isOpeningApp ? 'auth-spinner' : ''} />
        <span>
          {isOpeningApp
            ? (isAr ? 'جاري فتح التطبيق...' : (isEn ? 'Opening workspace...' : 'Ouverture de l’espace...'))
            : (isAr ? 'الدخول كزائر (استكشاف التطبيق)' : (isEn ? 'Continue as Guest' : 'Continuer en tant qu’invité'))}
        </span>
      </button>

      {/* Secondary footer switch */}
      <div className="auth-form__footer">
        <span className="auth-form__footer-text">
          {isAr ? 'ليس لديك حساب؟' : (isEn ? "Don't have an account?" : "Vous n'avez pas de compte ?")}
        </span>
        <button
          type="button"
          className="auth-link auth-link--primary"
          onClick={onSwitchToSignup}
          disabled={isSubmitting}
        >
          {isAr ? 'إنشاء حساب جديد' : (isEn ? 'Create an account' : 'Créer un compte')}
        </button>
      </div>
    </form>
  );
}
