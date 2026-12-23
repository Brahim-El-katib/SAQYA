import { useTranslation } from 'react-i18next';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import './ThemeToggle.css';

export default function ThemeToggle({ showLabel = false, className = '' }) {
  const { t } = useTranslation();
  const { isDark, toggleTheme } = useTheme();

  const currentLabel = isDark ? t('theme.dark') : t('theme.light');
  const nextThemeLabel = isDark ? t('theme.light') : t('theme.dark');

  return (
    <button
      type="button"
      className={`theme-toggle ${isDark ? 'theme-toggle--dark' : 'theme-toggle--light'} ${className}`}
      onClick={toggleTheme}
      title={nextThemeLabel}
      aria-label={`${t('theme.theme')}: ${currentLabel}`}
    >
      <div className="theme-toggle__icon-wrap">
        {isDark ? (
          <Moon size={18} className="theme-toggle__icon theme-toggle__icon--moon" />
        ) : (
          <Sun size={18} className="theme-toggle__icon theme-toggle__icon--sun" />
        )}
      </div>
      {showLabel && (
        <span className="theme-toggle__label">{currentLabel}</span>
      )}
    </button>
  );
}
