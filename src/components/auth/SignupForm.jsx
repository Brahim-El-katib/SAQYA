import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { User, Mail, Lock, Phone, Eye, EyeOff, AlertCircle, CheckCircle2, Loader2, Check, Compass } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function SignupForm({
  onSwitchToLogin,
  onGuestOpen,
  isOpeningApp = false,
}) {
  const { t, i18n } = useTranslation();
  const { signUp, signInAsGuest, isConfigured } = useAuth();
  const lang = (i18n.language || 'ar').toLowerCase();
  const isAr = lang.startsWith('ar');
  const isEn = lang.startsWith('en');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Password rules validation
  const rules = useMemo(() => {
    return {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      number: /[0-9]/.test(password),
    };
  }, [password]);

  const validate = () => {
    if (!fullName.trim()) {
      setErrorMsg(t('auth.fullNameRequired', 'الاسم الكامل مطلوب.'));
      return false;
    }
    if (!email.trim()) {
      setErrorMsg(t('auth.emailRequired', 'البريد الإلكتروني مطلوب.'));
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMsg(t('auth.validEmail', 'يرجى إدخال بريد إلكتروني صحيح.'));
      return false;
    }
    if (password.length < 8) {
      setErrorMsg(t('auth.passwordLength', 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.'));
      return false;
    }
    if (password !== confirmPassword) {
      setErrorMsg(t('auth.passwordMismatch', 'كلمتا المرور غير متطابقتين.'));
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!validate()) return;

    setIsSubmitting(true);

    try {
      const { data, error } = await signUp({
        email,
        password,
        fullName,
        phone,
      });

      if (error) {
        if (
          error.message?.includes('already registered') ||
          error.message === 'auth.emailAlreadyRegistered'
        ) {
          setErrorMsg(
            isAr
              ? 'هذا البريد الإلكتروني مسجل بالفعل. يرجى تسجيل الدخول.'
              : (isEn
                  ? 'This email address is already registered. Please sign in.'
                  : 'Cette adresse e-mail est déjà enregistrée. Veuillez vous connecter.')
          );
        } else {
          setErrorMsg(error.message || t('auth.signupError', 'تعذر إنشاء الحساب. حاول مرة أخرى.'));
        }
      } else if (data?.user && !data.session) {
        // Email confirmation is required by Supabase instance
        setSuccessMsg(
          isAr
            ? 'تم إنشاء الحساب بنجاح! تم إرسال رسالة تأكيد إلى بريدك الإلكتروني.'
            : (isEn
                ? 'Account created successfully! A confirmation email has been sent.'
                : 'Compte créé avec succès ! Un e-mail de confirmation a été envoyé.')
        );
      } else {
        setSuccessMsg(
          isAr
            ? 'تم إنشاء الحساب بنجاح! مرحباً بك في سقيا.'
            : (isEn
                ? 'Account created successfully! Welcome to SAQYA.'
                : 'Compte créé avec succès ! Bienvenue sur SAQYA.')
        );
      }
    } catch (err) {
      setErrorMsg(err.message || t('auth.signupError', 'حدث خطأ غير متوقع. حاول مرة أخرى.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      id="panel-signup"
      role="tabpanel"
      aria-labelledby="tab-signup"
      className="auth-form"
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="auth-form__header">
        <h2 className="auth-form__title">
          {isAr ? 'إنشاء حساب جديد' : (isEn ? 'Create an Account' : 'Créer un compte')}
        </h2>
        <p className="auth-form__subtitle">
          {isAr
            ? 'ابدأ تجربتك الذكية مع سقيا'
            : (isEn
                ? 'Start your smart farming experience with SAQYA.'
                : 'Commencez votre expérience avec SAQYA.')}
        </p>
      </div>

      {errorMsg && (
        <div className="auth-form__alert auth-form__alert--error" role="alert">
          <AlertCircle size={16} className="auth-form__alert-icon" />
          <span className="auth-form__alert-text">{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="auth-form__alert auth-form__alert--success" role="alert">
          <CheckCircle2 size={16} className="auth-form__alert-icon" />
          <span className="auth-form__alert-text">{successMsg}</span>
        </div>
      )}

      {/* Full Name */}
      <div className="auth-field">
        <label htmlFor="signup-name" className="auth-field__label">
          {t('auth.fullName', 'الاسم الكامل')}
        </label>
        <div className="auth-input-wrapper">
          <span className="auth-input-icon auth-input-icon--start">
            <User size={17} />
          </span>
          <input
            id="signup-name"
            type="text"
            autoComplete="name"
            className="auth-input"
            placeholder={t('auth.namePlaceholder', 'مثال: محمد علي')}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            disabled={isSubmitting}
          />
        </div>
      </div>

      {/* Email */}
      <div className="auth-field">
        <label htmlFor="signup-email" className="auth-field__label">
          {t('auth.email', 'البريد الإلكتروني')}
        </label>
        <div className="auth-input-wrapper">
          <span className="auth-input-icon auth-input-icon--start">
            <Mail size={17} />
          </span>
          <input
            id="signup-email"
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

      {/* Phone (Optional) */}
      <div className="auth-field">
        <label htmlFor="signup-phone" className="auth-field__label">
          {t('auth.phone', 'رقم الهاتف (اختياري)')}
        </label>
        <div className="auth-input-wrapper">
          <span className="auth-input-icon auth-input-icon--start">
            <Phone size={17} />
          </span>
          <input
            id="signup-phone"
            type="tel"
            autoComplete="tel"
            className="auth-input"
            placeholder={t('auth.phonePlaceholder', '+212 600000000')}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            disabled={isSubmitting}
            dir="ltr"
          />
        </div>
      </div>

      {/* Password */}
      <div className="auth-field">
        <label htmlFor="signup-password" className="auth-field__label">
          {t('auth.password', 'كلمة المرور')}
        </label>
        <div className="auth-input-wrapper">
          <span className="auth-input-icon auth-input-icon--start">
            <Lock size={17} />
          </span>
          <input
            id="signup-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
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
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>

        {/* Password Strength Checklist */}
        {password.length > 0 && (
          <div className="auth-password-rules" aria-live="polite">
            <div
              className={`auth-rule-item ${
                rules.length ? 'auth-rule-item--valid' : ''
              }`}
            >
              <span className="auth-rule-dot">
                {rules.length ? <Check size={11} /> : null}
              </span>
              <span>{t('auth.passwordRuleLength', 'على الأقل 8 أحرف')}</span>
            </div>
            <div
              className={`auth-rule-item ${
                rules.uppercase ? 'auth-rule-item--valid' : ''
              }`}
            >
              <span className="auth-rule-dot">
                {rules.uppercase ? <Check size={11} /> : null}
              </span>
              <span>{t('auth.passwordRuleUppercase', 'حرف كبير واحد')}</span>
            </div>
            <div
              className={`auth-rule-item ${
                rules.number ? 'auth-rule-item--valid' : ''
              }`}
            >
              <span className="auth-rule-dot">
                {rules.number ? <Check size={11} /> : null}
              </span>
              <span>{t('auth.passwordRuleNumber', 'رقم واحد على الأقل')}</span>
            </div>
          </div>
        )}
      </div>

      {/* Confirm Password */}
      <div className="auth-field">
        <label htmlFor="signup-confirm-password" className="auth-field__label">
          {t('auth.confirmPassword', 'تأكيد كلمة المرور')}
        </label>
        <div className="auth-input-wrapper">
          <span className="auth-input-icon auth-input-icon--start">
            <Lock size={17} />
          </span>
          <input
            id="signup-confirm-password"
            type={showConfirmPassword ? 'text' : 'password'}
            autoComplete="new-password"
            className="auth-input"
            placeholder={t('auth.confirmPasswordPlaceholder', '••••••••')}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={isSubmitting}
          />
          <button
            type="button"
            className="auth-input-icon-btn auth-input-icon--end"
            onClick={() => setShowConfirmPassword((prev) => !prev)}
            aria-label={
              showConfirmPassword
                ? t('auth.hidePassword', 'إخفاء كلمة المرور')
                : t('auth.showPassword', 'إظهار كلمة المرور')
            }
          >
            {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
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
            <span>{t('auth.creatingAccount', 'جاري إنشاء الحساب...')}</span>
          </>
        ) : (
          <span>{isAr ? 'إنشاء حسابي' : (isEn ? 'Create Account' : 'Créer mon compte')}</span>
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
          {isAr ? 'لديك حساب بالفعل؟' : (isEn ? 'Already have an account?' : 'Vous avez déjà un compte ?')}
        </span>
        <button
          type="button"
          className="auth-link auth-link--primary"
          onClick={onSwitchToLogin}
          disabled={isSubmitting}
        >
          {isAr ? 'تسجيل الدخول' : (isEn ? 'Log In' : 'Se connecter')}
        </button>
      </div>
    </form>
  );
}
