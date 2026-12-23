import { useState, useEffect, useMemo } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  Map,
  Bot,
  CloudSun,
  ShoppingBag,
  Sparkles,
  Settings,
  LogOut,
  X,
  Store,
  ShieldAlert,
  UserCircle,
  Users,
  Package,
  ArrowLeft,
  ArrowRight,
  Tractor,
  History,
  Megaphone,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import localDatabase from '../../services/localDatabase';
import Market3DLogo from '../common/Market3DLogo';
import './Sidebar.css';

// App 1 (Farmer): Farm Core IoT & Smart Irrigation
const farmFarmerNavItems = [
  { path: '/', labelKey: 'nav.dashboard', defaultLabel: 'الرئيسية', icon: LayoutDashboard },
  { path: '/field', labelKey: 'nav.myField', defaultLabel: 'أرضي', icon: Map },
  { path: '/robot', labelKey: 'nav.myRobot', defaultLabel: 'الروبوت', icon: Bot },
  { path: '/weather', labelKey: 'nav.weather', defaultLabel: 'الطقس', icon: CloudSun },
  { path: '/plans', labelKey: 'nav.plans', defaultLabel: 'الباقات والاشتراكات', icon: Sparkles },
  { path: '/settings', labelKey: 'nav.settings', defaultLabel: 'الإعدادات', icon: Settings },
];

// App 1 (Admin): Farm & IoT Platform Control Center
const farmAdminNavItems = [
  { path: '/admin', labelKey: 'admin.navFarmOverview', defaultLabel: 'لوحة التحكم الفلاحية', icon: ShieldAlert, tab: 'overview' },
  { path: '/admin?tab=pack_requests', labelKey: 'admin.navPackRequests', defaultLabel: 'طلبات الباقات والمصادقة', icon: Sparkles, tab: 'pack_requests' },
  { path: '/admin?tab=users', labelKey: 'admin.navUsers', defaultLabel: 'قاعدة بيانات الفلاحين', icon: Users, tab: 'users' },
  { path: '/admin?tab=farms', labelKey: 'admin.navFarms', defaultLabel: 'مراقبة الضيعات والأراضي', icon: Map, tab: 'farms' },
  { path: '/admin?tab=logs', labelKey: 'admin.navLogs', defaultLabel: 'سجل العمليات والرقابة', icon: History, tab: 'logs' },
];

// App 2 (Farmer): SAQYA Market & Farmers Community Platform
const marketFarmerNavItems = [
  { path: '/market', labelKey: 'market.navMarket', defaultLabel: 'السوق الفلاحي', icon: ShoppingBag, tab: 'market' },
  { path: '/market?tab=community', labelKey: 'market.navCommunity', defaultLabel: 'مجتمع الفلاحين والمنشورات', icon: Users, tab: 'community' },
  { path: '/market?tab=mystore', labelKey: 'market.navMyStore', defaultLabel: 'متجري الفلاحي والطلبيات', icon: Store, tab: 'mystore' },
  { path: '/market?tab=orders', labelKey: 'market.navMyOrders', defaultLabel: 'طلباتي ومشترياتي', icon: Package, tab: 'orders' },
  { path: '/profile', labelKey: 'nav.profile', defaultLabel: 'بروفايلي الفلاحي', icon: UserCircle },
  { path: '/ads', labelKey: 'market.navAds', defaultLabel: 'إعلانات وباقات السوق', icon: Megaphone },
];

// App 2 (Admin): Market & Community Control Center
const marketAdminNavItems = [
  { path: '/admin/market', labelKey: 'admin.navMarketOverview', defaultLabel: 'لوحة إدارة السوق', icon: Store, tab: 'overview' },
  { path: '/admin/market?tab=requests', labelKey: 'admin.navRequests', defaultLabel: 'طلبات الباقات والإعلانات', icon: Sparkles, tab: 'requests' },
  { path: '/admin/market?tab=stores', labelKey: 'admin.navStores', defaultLabel: 'المتاجر الفلاحية والبائعين', icon: ShoppingBag, tab: 'stores' },
  { path: '/admin/market?tab=products', labelKey: 'admin.navProducts', defaultLabel: 'المنتجات ومراقبة العروض', icon: Package, tab: 'products' },
  { path: '/admin/market?tab=banners', labelKey: 'admin.navBanners', defaultLabel: 'الإعلانات الممولة والبانر', icon: Megaphone, tab: 'banners' },
  { path: '/admin/market?tab=community', labelKey: 'admin.navCommunityMod', defaultLabel: 'رقابة مجتمع الفلاحين', icon: Users, tab: 'community' },
  { path: '/admin/market?tab=analytics', labelKey: 'admin.navAnalytics', defaultLabel: 'المعاملات المالية والمبيعات', icon: LayoutDashboard, tab: 'analytics' },
];

export default function Sidebar({ isOpen, onClose }) {
  const { t, i18n } = useTranslation();
  const isAr = (i18n.language || 'ar').startsWith('ar');
  const location = useLocation();
  const { signOut, isAdmin, user, isGuest } = useAuth();
  const [hasStore, setHasStore] = useState(false);

  // Check if current user has an active store (to conditionally show Store Ads & Offers menu)
  useEffect(() => {
    let isMounted = true;
    async function checkStore() {
      if (!user?.id || isGuest || user.id === 'guest-user') {
        if (isMounted) setHasStore(false);
        return;
      }
      try {
        const s = await localDatabase.getStoreByUserId(user.id);
        if (isMounted) setHasStore(Boolean(s));
      } catch (e) {
        if (isMounted) setHasStore(false);
      }
    }
    checkStore();
    return () => { isMounted = false; };
  }, [user, isGuest, location.pathname, location.search]);

  // Check which app ecosystem the user is in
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

  // Filter out Ads & Offers if the farmer does not own a store yet
  const effectiveMarketFarmerNavItems = useMemo(() => {
    if (hasStore) return marketFarmerNavItems;
    return marketFarmerNavItems.filter((item) => item.path !== '/ads');
  }, [hasStore]);

  // Separate navigation strictly based on role and ecosystem
  const navItems = isAdmin
    ? isMarketEcosystem
      ? marketAdminNavItems
      : farmAdminNavItems
    : isMarketEcosystem
    ? effectiveMarketFarmerNavItems
    : farmFarmerNavItems;

  const handleSignOut = () => {
    onClose();
    signOut();
  };

  return (
    <>
      {/* Mobile overlay backdrop */}
      <div
        className={`sidebar__overlay ${isOpen ? 'sidebar__overlay--visible' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}>
        {/* Logo & Mobile Close Button */}
        <div className="sidebar__logo">
          <div className="sidebar__brand">
            {isMarketEcosystem ? (
              <Market3DLogo size={32} />
            ) : (
              <img
                src="/assets/logo/saqya-logo.svg"
                alt=""
                className="sidebar__logo-img"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            )}
            <div className="sidebar__brand-text-group">
              <span className="sidebar__logo-text">
                {isMarketEcosystem
                  ? (isAr ? 'سُقيا ماركت' : 'SAQYA MARKET')
                  : (isAdmin ? 'SAQYA ADMIN' : t('app.name'))}
              </span>
              {isAdmin && (
                <span className="sidebar__admin-pill">
                  {isMarketEcosystem
                    ? (isAr ? 'إدارة السوق' : 'MARKET ADMIN')
                    : (isAr ? 'الإدارة العامة' : 'CENTRAL ADMIN')}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            className="sidebar__close-btn"
            onClick={onClose}
            aria-label={t('common.close', 'إغلاق القائمة')}
          >
            <X size={20} />
          </button>
        </div>

        {/* Clean Main Navigation */}
        <nav className="sidebar__nav" role="navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const fullCurrent = `${location.pathname}${location.search}`;
            let isMatch = false;
            if (item.tab) {
              if (item.tab === 'overview') {
                isMatch = location.pathname === item.path && (!location.search || location.search === '' || location.search.includes('tab=overview'));
              } else if (item.tab === 'market') {
                isMatch = location.pathname === '/market' && (!location.search || !location.search.includes('tab='));
              } else if (item.tab === 'mystore') {
                isMatch = fullCurrent.includes('tab=mystore') || location.pathname === '/my-store' || location.pathname.startsWith('/store');
              } else {
                isMatch = fullCurrent.includes(`tab=${item.tab}`);
              }
            } else {
              if (item.path === '/my-store') {
                isMatch = location.pathname === '/my-store' || location.pathname.startsWith('/store');
              } else if (item.path === '/ads') {
                isMatch = location.pathname === '/ads' || location.pathname === '/seller-packs' || location.pathname === '/packs';
              } else {
                isMatch = location.pathname === item.path;
              }
            }

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`sidebar__nav-link ${isMatch ? 'active' : ''}`}
                onClick={onClose}
              >
                <Icon size={20} />
                <span>{item.labelKey ? t(item.labelKey, item.defaultLabel) : item.defaultLabel}</span>
              </Link>
            );
          })}
        </nav>

        {/* High-End Gateway Switcher Banner at the Bottom */}
        <div className="sidebar__gateway-bottom">
          {isAdmin ? (
            isMarketEcosystem ? (
              <NavLink
                to="/admin"
                className="gateway-banner farm-gateway"
                onClick={onClose}
                title={t('admin.gatewayToApp1Title', 'إدارة الفلاحة والعتاد (تطبيق 1)')}
              >
                <div className="gateway-content-row">
                  <div className="gateway-icon-circle blue">
                    <Tractor size={20} />
                  </div>
                  <div className="gateway-texts">
                    <strong>{t('admin.gatewayToApp1Title', 'إدارة الفلاحة والعتاد (تطبيق 1)')}</strong>
                    <span>{t('admin.gatewayToApp1Desc', 'الفلاحين، باقات الروبوت، والأراضي')}</span>
                  </div>
                  <span className="gateway-arrow-pill">{isAr ? '←' : '→'}</span>
                </div>
              </NavLink>
            ) : (
              <NavLink
                to="/admin/market"
                className="gateway-banner market-gateway"
                onClick={onClose}
                title={t('admin.gatewayToApp2Title', 'إدارة السوق والمجتمع (تطبيق 2)')}
              >
                <div className="gateway-content-row">
                  <div className="gateway-icon-circle green">
                    <Store size={20} />
                  </div>
                  <div className="gateway-texts">
                    <strong>{t('admin.gatewayToApp2Title', 'إدارة السوق والمجتمع (تطبيق 2)')}</strong>
                    <span>{t('admin.gatewayToApp2Desc', 'المتاجر، المنتجات، الإعلانات والرقابة')}</span>
                  </div>
                  <span className="gateway-arrow-pill">{isAr ? '←' : '→'}</span>
                </div>
              </NavLink>
            )
          ) : isMarketEcosystem ? (
            <NavLink
              to="/field"
              className="gateway-banner farm-gateway"
              onClick={onClose}
              title={t('admin.gatewayFarmerAppTitle', 'تطبيق المزرعة والروبوت')}
            >
              <div className="gateway-content-row">
                <div className="gateway-icon-circle blue">
                  <Tractor size={20} />
                </div>
                <div className="gateway-texts">
                  <strong>{t('admin.gatewayFarmerAppTitle', 'تطبيق المزرعة والروبوت')}</strong>
                  <span>{t('admin.gatewayFarmerAppDesc', 'رسم الأرض، الروبوت، والري الذكي')}</span>
                </div>
                <span className="gateway-arrow-pill">{isAr ? '←' : '→'}</span>
              </div>
            </NavLink>
          ) : (
            <NavLink
              to="/market"
              className="gateway-banner market-gateway"
              onClick={onClose}
              title={t('admin.gatewayMarketAppTitle', 'سُقيا ماركت والمجتمع')}
            >
              <div className="gateway-content-row">
                <div className="gateway-icon-circle green">
                  <ShoppingBag size={20} />
                </div>
                <div className="gateway-texts">
                  <strong>{t('admin.gatewayMarketAppTitle', 'سُقيا ماركت والمجتمع')}</strong>
                  <span>{t('admin.gatewayMarketAppDesc', 'السوق الفلاحي، المتاجر، والتواصل')}</span>
                </div>
                <span className="gateway-arrow-pill">{isAr ? '←' : '→'}</span>
              </div>
            </NavLink>
          )}
        </div>

        {/* Footer */}
        <div className="sidebar__footer">
          <button
            type="button"
            className="sidebar__logout-btn"
            onClick={handleSignOut}
            aria-label={t('auth.signOut', 'تسجيل الخروج')}
          >
            <LogOut size={18} />
            <span>{t('auth.signOut', 'تسجيل الخروج')}</span>
          </button>
          <p className="sidebar__version">{isAdmin ? 'SAQYA v1.0 Admin' : 'SAQYA v1.0'}</p>
        </div>
      </aside>
    </>
  );
}
