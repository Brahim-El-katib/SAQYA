import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Languages,
  Bell,
  Database,
  Download,
  Eye,
  RotateCcw,
  Check,
  X,
  ExternalLink,
  Sun,
  Moon,
  User,
  LogOut,
} from 'lucide-react';

import { useFarm } from '../../contexts/FarmContext';
import { useNotifications } from '../../contexts/NotificationContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import ToggleSwitch from '../../components/forms/ToggleSwitch';
import ConfirmDialog from '../../components/feedback/ConfirmDialog';
import storageService from '../../services/storageService';
import { DEMO_FARM, DEMO_MEASUREMENTS, DEMO_MISSION } from '../../data/demoField';
import './Settings.css';

export default function Settings() {
  const { t, i18n } = useTranslation();
  const { farm, saveFarm } = useFarm();
  const { showToast } = useNotifications();
  const { theme, setTheme } = useTheme();
  const { user, signOut, databaseMode } = useAuth();

  const isAr = (i18n.language || 'ar').startsWith('ar');

  // Farm Notification Preferences
  const [farmNotificationPrefs, setFarmNotificationPrefs] = useState(() => {
    return (
      storageService.getSettings()?.notifications || {
        weather: true,
        moisture: true,
        robot: true,
        mission: true,
      }
    );
  });

  const [showDataModal, setShowDataModal] = useState(false);
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [exportedData, setExportedData] = useState(null);

  // Language switch
  const handleLanguageChange = (lang) => {
    i18n.changeLanguage(lang);
    showToast(t('settings.dataSaved'), 'success');
  };

  // Farm Notification Toggle
  const handleToggleFarmPref = (key, value) => {
    const updated = { ...farmNotificationPrefs, [key]: value };
    setFarmNotificationPrefs(updated);
    storageService.saveSettings({ notifications: updated });
    showToast(t('settings.dataSaved'), 'success');
  };

  // View saved data
  const handleViewData = () => {
    const data = storageService.exportAllData();
    setExportedData(JSON.stringify(data, null, 2));
    setShowDataModal(true);
  };

  // Export JSON
  const handleExportJSON = () => {
    const data = storageService.exportAllData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `saqya-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(t('common.operationSuccess'), 'success');
  };

  // Reset Demo Data
  const handleResetConfirm = () => {
    storageService.resetAllData();
    storageService.saveFarm(DEMO_FARM);
    storageService.saveMeasurements(DEMO_MEASUREMENTS);
    storageService.saveMissions([DEMO_MISSION]);
    saveFarm(DEMO_FARM);
    setShowConfirmReset(false);
    showToast(t('settings.resetSuccess'), 'success');
  };

  return (
    <div className="settings-page" dir={isAr ? 'rtl' : 'ltr'}>
      {/* Top Header */}
      <div className="settings-header">
        <h1 className="settings-header__title">{t('settings.title', 'الإعدادات')}</h1>
        <p className="settings-header-subtitle">
          {t('settings.subtitle', 'ضبط معطيات الأرض، مستشعرات التربة، الروبوت، والتنبيهات الهيدرولوجية')}
        </p>
      </div>

      {/* 1. Farm Information */}
      <div className="settings-card">
        <div className="settings-card__header">
          <MapPin size={20} color="var(--color-primary)" />
          <h2 className="settings-card__title">{t('settings.farmInfo', 'معلومات الأرض')}</h2>
        </div>
        <div className="settings-card__body">
          {farm ? (
            <>
              <div className="detail-row">
                <span className="detail-label">{t('field.fieldName', 'اسم الأرض')}</span>
                <span className="detail-value">{farm.name}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">{t('common.area', 'المساحة')}</span>
                <span className="detail-value">
                  {farm.areaSquareMeters >= 10000
                    ? `${(farm.areaSquareMeters / 10000).toFixed(2)} ${t('common.hectare', 'هكتار')}`
                    : `${Math.round(farm.areaSquareMeters)} ${t('common.sqm', 'م²')}`}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">{t('field.cropType', 'نوع المحصول')}</span>
                <span className="detail-value">
                  {farm.cropType ? t(`field.cropTypes.${farm.cropType}`) : t('field.cropTypes.none')}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">{t('field.soilType', 'نوع التربة')}</span>
                <span className="detail-value">
                  {farm.soilType ? t(`field.soilTypes.${farm.soilType}`) : t('field.soilTypes.none')}
                </span>
              </div>

              <div style={{ marginTop: 'var(--spacing-xs)' }}>
                <Link to="/field" className="btn-link" style={{ paddingInlineStart: 0 }}>
                  <span>{t('field.editField', 'تعديل حدود ومعطيات الأرض')}</span>
                  <ExternalLink size={14} />
                </Link>
              </div>
            </>
          ) : (
            <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
              {t('settings.noSavedData', 'لا توجد بيانات محفوظة')}
            </div>
          )}
        </div>
      </div>

      {/* 2. Farm Notification Preferences */}
      <div className="settings-card">
        <div className="settings-card__header">
          <Bell size={20} color="var(--color-primary)" />
          <h2 className="settings-card__title">{t('settings.notificationPrefs', 'تفضيلات الإشعارات')}</h2>
        </div>
        <div className="settings-card__body">
          <div className="settings-toggle-row">
            <span style={{ fontSize: 'var(--font-size-sm)' }}>{t('settings.weatherAlerts', 'تنبيهات الطقس')}</span>
            <ToggleSwitch
              id="pref-weather"
              checked={farmNotificationPrefs.weather}
              onChange={(val) => handleToggleFarmPref('weather', val)}
            />
          </div>

          <div className="settings-toggle-row">
            <span style={{ fontSize: 'var(--font-size-sm)' }}>{t('settings.moistureAlerts', 'تنبيهات الرطوبة')}</span>
            <ToggleSwitch
              id="pref-moisture"
              checked={farmNotificationPrefs.moisture}
              onChange={(val) => handleToggleFarmPref('moisture', val)}
            />
          </div>

          <div className="settings-toggle-row">
            <span style={{ fontSize: 'var(--font-size-sm)' }}>{t('settings.robotAlerts', 'تنبيهات الروبوت')}</span>
            <ToggleSwitch
              id="pref-robot"
              checked={farmNotificationPrefs.robot}
              onChange={(val) => handleToggleFarmPref('robot', val)}
            />
          </div>

          <div className="settings-toggle-row">
            <span style={{ fontSize: 'var(--font-size-sm)' }}>{t('settings.missionAlerts', 'تنبيهات إكمال المهمة')}</span>
            <ToggleSwitch
              id="pref-mission"
              checked={farmNotificationPrefs.mission}
              onChange={(val) => handleToggleFarmPref('mission', val)}
            />
          </div>
        </div>
      </div>

      {/* 3. Data Management */}
      <div className="settings-card">
        <div className="settings-card__header">
          <Database size={20} color="var(--color-primary)" />
          <h2 className="settings-card__title">{t('settings.dataManagement', 'إدارة بيانات المزرعة')}</h2>
        </div>
        <div className="settings-card__body">
          <div className="data-actions-group">
            <button className="btn-tool" onClick={handleViewData}>
              <Eye size={16} />
              <span>{t('settings.viewData', 'عرض البيانات المحفوظة')}</span>
            </button>

            <button className="btn-tool" onClick={handleExportJSON}>
              <Download size={16} />
              <span>{t('settings.exportData', 'تصدير البيانات')}</span>
            </button>

            <button
              className="btn-tool btn-tool--danger"
              onClick={() => setShowConfirmReset(true)}
            >
              <RotateCcw size={16} />
              <span>{t('settings.resetData', 'إعادة ضبط البيانات الافتراضية')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4. Language Selection */}
      <div className="settings-card">
        <div className="settings-card__header">
          <Languages size={20} color="var(--color-primary)" />
          <h2 className="settings-card__title">{t('settings.languageSettings', 'إعدادات اللغة')}</h2>
        </div>
        <div className="settings-card__body">
          <div className="lang-selector-group">
            <button
              className={`lang-btn ${i18n.language === 'ar' ? 'lang-btn--active' : ''}`}
              onClick={() => handleLanguageChange('ar')}
            >
              {i18n.language === 'ar' && <Check size={16} />}
              <span>{t('common.arabic', 'العربية')} (العربية)</span>
            </button>

            <button
              className={`lang-btn ${i18n.language === 'fr' ? 'lang-btn--active' : ''}`}
              onClick={() => handleLanguageChange('fr')}
            >
              {i18n.language === 'fr' && <Check size={16} />}
              <span>{t('common.french', 'الفرنسية')} (Français)</span>
            </button>

            <button
              className={`lang-btn ${i18n.language === 'en' ? 'lang-btn--active' : ''}`}
              onClick={() => handleLanguageChange('en')}
            >
              {i18n.language === 'en' && <Check size={16} />}
              <span>{t('common.english', 'الإنجليزية')} (English)</span>
            </button>
          </div>
        </div>
      </div>

      {/* 5. Theme Selection */}
      <div className="settings-card">
        <div className="settings-card__header">
          {theme === 'dark' ? (
            <Moon size={20} color="var(--color-primary)" />
          ) : (
            <Sun size={20} color="var(--color-primary)" />
          )}
          <h2 className="settings-card__title">{t('theme.theme', 'المظهر')}</h2>
        </div>
        <div className="settings-card__body">
          <div className="lang-selector-group">
            <button
              className={`lang-btn ${theme === 'light' ? 'lang-btn--active' : ''}`}
              onClick={() => {
                setTheme('light');
                showToast(t('settings.dataSaved', 'تم الحفظ'), 'success');
              }}
            >
              <Sun size={16} />
              {theme === 'light' && <Check size={16} />}
              <span>{t('theme.light', 'فاتح')}</span>
            </button>

            <button
              className={`lang-btn ${theme === 'dark' ? 'lang-btn--active' : ''}`}
              onClick={() => {
                setTheme('dark');
                showToast(t('settings.dataSaved', 'تم الحفظ'), 'success');
              }}
            >
              <Moon size={16} />
              {theme === 'dark' && <Check size={16} />}
              <span>{t('theme.dark', 'داكن')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 6. User Session & Sign Out */}
      <div className="settings-card">
        <div className="settings-card__header">
          <User size={20} color="var(--color-primary)" />
          <h2 className="settings-card__title">{t('settings.account', 'جلسة الدخول')}</h2>
        </div>
        <div className="settings-card__body">
          <div className="detail-row">
            <span className="detail-label">{t('auth.email', 'البريد الإلكتروني')}</span>
            <span className="detail-value">{user?.email || '—'}</span>
          </div>

          <div className="detail-row">
            <span className="detail-label">{isAr ? 'محرك قاعدة البيانات' : 'Base de données'}</span>
            <span className="detail-value" style={{ color: '#059669', fontWeight: 700 }}>
              {databaseMode === 'supabase_cloud'
                ? 'Supabase Cloud PostgreSQL'
                : 'Local Database (SHA-256)'}
            </span>
          </div>

          <div style={{ marginTop: 'var(--spacing-md)', paddingTop: 'var(--spacing-sm)', borderTop: '1px solid var(--color-border-light)' }}>
            <button
              type="button"
              className="btn-tool btn-tool--danger"
              onClick={signOut}
              style={{ padding: '8px 16px' }}
            >
              <LogOut size={16} />
              <span>{t('auth.signOut', isAr ? 'تسجيل الخروج' : 'Déconnexion')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* View Data Modal */}
      {showDataModal && (
        <div
          className="json-viewer-modal"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowDataModal(false);
          }}
          role="dialog"
          aria-modal="true"
        >
          <div className="json-viewer-card">
            <div className="farm-form-header">
              <h3 className="farm-form-title">{t('settings.savedFarmData', 'بيانات المزرعة')}</h3>
              <button
                type="button"
                onClick={() => setShowDataModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-secondary)' }}
                aria-label={t('common.close')}
              >
                <X size={20} />
              </button>
            </div>
            <pre className="json-viewer-body">{exportedData}</pre>
          </div>
        </div>
      )}

      {/* Confirm Reset Dialog */}
      <ConfirmDialog
        isOpen={showConfirmReset}
        title={t('settings.resetData', 'إعادة ضبط البيانات')}
        message={t('settings.resetConfirm', 'هل أنت متأكد من استعادة البيانات الافتراضية؟')}
        variant="danger"
        onConfirm={handleResetConfirm}
        onCancel={() => setShowConfirmReset(false)}
      />
    </div>
  );
}