import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Bell, Languages, ChevronDown, Check, ShoppingBag, ShoppingCart, ShieldAlert, Store, Tractor } from 'lucide-react';
import { useFarm } from '../../contexts/FarmContext';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import { useCart } from '../../contexts/CartContext';
import NotificationPanel from '../notifications/NotificationPanel';
import ThemeToggle from '../theme/ThemeToggle';
import Market3DLogo from '../common/Market3DLogo';
import './Header.css';

const LANGUAGES = [
  { code: 'ar', label: 'العربية', short: 'AR' },
  { code: 'fr', label: 'Français', short: 'FR' },
  { code: 'en', label: 'English', short: 'EN' },
];

export default function Header({ onMenuToggle }) {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const { farm } = useFarm();
  const { isAdmin } = useAuth();
  const { unreadCount } = useNotifications();
  const { totalItems, openCart } = useCart();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const notifRef = useRef(null);
  const langRef = useRef(null);

  const isAr = (i18n.language || 'ar').startsWith('ar');
  const isFr = (i18n.language || 'ar').startsWith('fr');
  const isEn = (i18n.language || 'ar').startsWith('en');

  const isMarketEcosystem =
    location.pathname.startsWith('/admin/market') ||
    location.pathname.startsWith('/market') ||
    location.pathname.startsWith('/store') ||
    location.pathname.startsWith('/my-store') ||
    location.pathname.startsWith('/seller-packs') ||
    location.pathname.startsWith('/packs') ||
    location.pathname.startsWith('/ads') ||
    location.pathname.startsWith('/seller-portal') ||
    location.pathname.startsWith('/profile');
  const isMarketAdmin = location.pathname.startsWith('/admin/market');

  const currentLang = i18n.language || 'ar';
  const currentLangObj = LANGUAGES.find((l) => l.code === currentLang) || LANGUAGES[0];

  const handleSelectLanguage = (code) => {
    i18n.changeLanguage(code);
    setShowLangMenu(false);
  };

  const handleToggleNotifications = () => {
    setShowNotifications((prev) => !prev);
    setShowLangMenu(false);
  };

  const handleToggleLangMenu = () => {
    setShowLangMenu((prev) => !prev);
    setShowNotifications(false);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
      if (langRef.current && !langRef.current.contains(e.target)) {
        setShowLangMenu(false);
      }
    };

    if (showNotifications || showLangMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showNotifications, showLangMenu]);

  const displayName = isAdmin
    ? (isMarketAdmin
        ? (isAr ? 'سُقيا ماركت — الإدارة' : (isFr ? 'SAQYA MARKET ADMIN' : 'SAQYA MARKET ADMIN'))
        : 'SAQYA ADMIN')
    : (isMarketEcosystem
        ? (isAr ? 'سُقيا ماركت' : 'SAQYA MARKET')
        : (farm?.name || t('app.name')));

  return (
    <header className="header">
      <div className="header__start">
        <button
          className="header__menu-btn"
          onClick={onMenuToggle}
          aria-label={t('common.actions')}
        >
          <Menu size={22} />
        </button>
        <span className="header__farm-name" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          {isMarketEcosystem ? null : isAdmin ? (
            <>
              <ShieldAlert size={16} style={{ color: '#10B981' }} />
              <span>{displayName}</span>
            </>
          ) : (
            <span>{displayName}</span>
          )}
        </span>
      </div>

      <div className="header__end">
        {/* Navigation shortcut between Smart Farm (App 1) and SAQYA Market (App 2) */}
        {!isAdmin && (
          isMarketEcosystem ? (
            <Link
              to="/"
              className="header__icon-btn header__market-btn"
              title={isAr ? 'الرجوع إلى الضيعة الذكية' : (isFr ? 'Retour à la ferme connectée' : 'Return to Smart Farm')}
              aria-label="Smart Farm"
            >
              <Tractor size={20} />
            </Link>
          ) : (
            <Link
              to="/market"
              className="header__icon-btn header__market-btn"
              title={isAr ? 'سُقيا ماركت ومجتمع الفلاحين' : (isFr ? 'SAQYA MARKET & Communauté' : 'SAQYA MARKET & Community')}
              aria-label="SAQYA MARKET"
            >
              <ShoppingBag size={20} />
            </Link>
          )
        )}

        {/* Shopping Cart button with badge counter */}
        {!isAdmin && (
          <button
            type="button"
            className="header__icon-btn header__cart-btn"
            onClick={openCart}
            title={isAr ? 'سلة المشتريات' : (isFr ? 'Panier d’achats' : 'Shopping Cart')}
            aria-label="Panier"
          >
            <ShoppingCart size={20} />
            {totalItems > 0 && (
              <span className="header__badge header__cart-badge">
                {totalItems > 9 ? '9+' : totalItems}
              </span>
            )}
          </button>
        )}

        {/* Notifications */}
        <div ref={notifRef} style={{ position: 'relative' }}>
          <button
            className={`header__icon-btn ${showNotifications ? 'header__icon-btn--active' : ''}`}
            onClick={handleToggleNotifications}
            aria-label={t('notifications.title')}
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="header__badge">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <NotificationPanel onClose={() => setShowNotifications(false)} />
          )}
        </div>

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* Language Switcher */}
        <div ref={langRef} className="header__lang-wrap">
          <button
            type="button"
            className={`header__lang-btn ${showLangMenu ? 'header__lang-btn--active' : ''}`}
            onClick={handleToggleLangMenu}
            aria-label={t('common.language')}
            aria-expanded={showLangMenu}
          >
            <Languages size={18} />
            <span className="header__lang-label">{currentLangObj.short}</span>
            <ChevronDown
              size={13}
              className={`header__lang-chevron ${showLangMenu ? 'header__lang-chevron--open' : ''}`}
            />
          </button>

          {showLangMenu && (
            <div className="header__lang-dropdown" role="menu">
              {LANGUAGES.map((lang) => {
                const isActive = lang.code === currentLang;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    role="menuitem"
                    className={`header__lang-option ${isActive ? 'header__lang-option--active' : ''}`}
                    onClick={() => handleSelectLanguage(lang.code)}
                  >
                    <span className="header__lang-option-text">
                      <span className="header__lang-short">{lang.short}</span>
                      <span>{lang.label}</span>
                    </span>
                    {isActive && <Check size={14} />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
