import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Mail, ArrowRight, ArrowLeft, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function ForgotPasswordForm({ onBackToLogin }) {
  const { t, i18n } = useTranslation();
  const { resetPassword, isConfigured } = useAuth();
  const lang = (i18n.language || 'ar').toLowerCase();
  const isAr = lang.startsWith('ar');
  const isEn = lang.startsWith('en');
  const BackArrow = isAr ? ArrowRight : ArrowLeft;

  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!email.trim()) {
      setErrorMsg(t('auth.emailRequired', 'البريد الإلكتروني مطلوب.'));
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMsg(t('auth.validEmail', 'يرجى إدخال بريد إلكتروني صحيح.'));
      return false;
    }

    setIsSubmitting(true);

    try {
      const { error } = await resetPassword({ email });
      if (error) {
        setErrorMsg(error.message || t('auth.passwordResetError', 'تعذر إرسال رابط الاستعادة. حاول مرة أخرى.'));
      } else {
        setSuccessMsg(
          isAr
            ? 'تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.'
            : (isEn
                ? 'A password reset link has been sent to your email.'
                : 'Un e-mail de réinitialisation a été envoyé à votre adresse.')
        );
      }
    } catch (err) {
      setErrorMsg(err.message || t('auth.passwordResetError', 'حدث خطأ غير متوقع. حاول مرة أخرى.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <div className="auth-form__header">
        <h2 className="auth-form__title">
          {isAr ? 'استعادة كلمة المرور' : (isEn ? 'Forgot Password' : 'Mot de passe oublié')}
        </h2>
        <p className="auth-form__subtitle">
          {isAr
            ? 'أدخل بريدك الإلكتروني لتلقي رابط إعادة تعيين كلمة المرور.'
            : (isEn
                ? 'Enter your email address to receive a password reset link.'
                : 'Saisissez votre adresse e-mail pour recevoir un lien de réinitialisation.')}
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

      {/* Email input */}
      <div className="auth-field">
        <label htmlFor="reset-email" className="auth-field__label">
          {t('auth.email', 'البريد الإلكتروني')}
        </label>
        <div className="auth-input-wrapper">
          <span className="auth-input-icon auth-input-icon--start">
            <Mail size={17} />
          </span>
          <input
            id="reset-email"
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

      {/* Submit Button */}
      <button
        type="submit"
        className="auth-submit-btn"
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <>
            <Loader2 size={18} className="auth-spinner" />
            <span>{t('auth.sending', 'جارٍ الإرسال...')}</span>
          </>
        ) : (
          <span>{isAr ? 'إرسال رابط الاستعادة' : (isEn ? 'Send Reset Link' : 'Envoyer le lien')}</span>
        )}
      </button>

      {/* Back to Login link */}
      <div className="auth-form__footer">
        <button
          type="button"
          className="auth-link auth-link--back"
          onClick={onBackToLogin}
          disabled={isSubmitting}
        >
          <BackArrow size={15} />
          <span>{isAr ? 'العودة إلى تسجيل الدخول' : (isEn ? 'Back to Login' : 'Retour à la connexion')}</span>
        </button>
      </div>
    </form>
  );
}
