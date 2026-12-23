import { useTranslation } from 'react-i18next';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

export default function AuthHeaderControls() {
  const { t, i18n } = useTranslation();
  const { theme, setTheme } = useTheme();

  const isArabic = (i18n.language || 'ar').startsWith('ar');

  const handleLanguageChange = (lang) => {
    if (i18n.language !== lang) {
      i18n.changeLanguage(lang);
    }
  };

  return (
    <header className="auth-header-controls" role="toolbar" aria-label={t('settings.preferences', 'تفضيلات')}>
      {/* Theme Switcher */}
      <div className="auth-header-controls__group" role="group" aria-label={t('theme.theme', 'المظهر')}>
        <div className="auth-segmented-control auth-segmented-control--theme">
          <button
            type="button"
            className={`auth-segmented-control__btn ${
              theme === 'light' ? 'auth-segmented-control__btn--active' : ''
            }`}
            onClick={() => setTheme('light')}
            aria-pressed={theme === 'light'}
            aria-label={t('theme.light', 'الوضع الفاتح')}
            title={t('theme.light', 'الوضع الفاتح')}
          >
            <Sun size={15} />
            <span className="auth-segmented-control__label">
              {isArabic ? 'فاتح' : (i18n.language === 'en' ? 'Light' : 'Clair')}
            </span>
          </button>
          <button
            type="button"
            className={`auth-segmented-control__btn ${
              theme === 'dark' ? 'auth-segmented-control__btn--active' : ''
            }`}
            onClick={() => setTheme('dark')}
            aria-pressed={theme === 'dark'}
            aria-label={t('theme.dark', 'الوضع الداكن')}
            title={t('theme.dark', 'الوضع الداكن')}
          >
            <Moon size={15} />
            <span className="auth-segmented-control__label">
              {isArabic ? 'داكن' : (i18n.language === 'en' ? 'Dark' : 'Sombre')}
            </span>
          </button>
        </div>
      </div>

      {/* Language Switcher */}
      <div className="auth-header-controls__group" role="group" aria-label={t('common.language', 'اللغة')}>
        <div className="auth-segmented-control auth-segmented-control--lang">
          <button
            type="button"
            className={`auth-segmented-control__btn ${
              i18n.language === 'ar' ? 'auth-segmented-control__btn--active' : ''
            }`}
            onClick={() => handleLanguageChange('ar')}
            aria-pressed={i18n.language === 'ar'}
            aria-label="العربية"
          >
            العربية
          </button>
          <button
            type="button"
            className={`auth-segmented-control__btn ${
              i18n.language === 'fr' ? 'auth-segmented-control__btn--active' : ''
            }`}
            onClick={() => handleLanguageChange('fr')}
            aria-pressed={i18n.language === 'fr'}
            aria-label="Français"
          >
            FR
          </button>
          <button
            type="button"
            className={`auth-segmented-control__btn ${
              i18n.language === 'en' ? 'auth-segmented-control__btn--active' : ''
            }`}
            onClick={() => handleLanguageChange('en')}
            aria-pressed={i18n.language === 'en'}
            aria-label="English"
          >
            EN
          </button>
        </div>
      </div>
    </header>
  );
}
