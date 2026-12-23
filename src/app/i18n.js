import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import arTranslation from '../locales/ar/translation.json';
import frTranslation from '../locales/fr/translation.json';
import enTranslation from '../locales/en/translation.json';
import storageService from '../services/storageService';

const savedLanguage = storageService.getLanguage();

i18n.use(initReactI18next).init({
  resources: {
    ar: { translation: arTranslation },
    fr: { translation: frTranslation },
    en: { translation: enTranslation },
  },
  lng: savedLanguage || 'ar',
  fallbackLng: 'ar',
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
});

// Update document direction and language when language changes
i18n.on('languageChanged', (lng) => {
  const dir = lng === 'ar' ? 'rtl' : 'ltr';
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', lng);
  }
  storageService.saveLanguage(lng);
});

// Set initial direction
if (typeof document !== 'undefined' && document.documentElement) {
  const initialDir = (savedLanguage || 'ar') === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.setAttribute('dir', initialDir);
  document.documentElement.setAttribute('lang', savedLanguage || 'ar');
}

export default i18n;
