import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  CloudRain,
  Droplet,
  Bot,
  CheckCircle,
  Wifi,
  Bell,
  ShoppingBag,
  Store,
  Package,
  Users,
  Heart,
  MessageCircle,
} from 'lucide-react';
import { useNotifications } from '../../contexts/NotificationContext';
import { stripEmojis } from '../../services/storageService';
import './NotificationPanel.css';

const categoryConfig = {
  pack: { icon: Package, className: 'notif-panel__icon--order' },
  order: { icon: ShoppingBag, className: 'notif-panel__icon--order' },
  order_status: { icon: Package, className: 'notif-panel__icon--order' },
  store: { icon: Store, className: 'notif-panel__icon--store' },
  community: { icon: MessageCircle, className: 'notif-panel__icon--store' },
  follow: { icon: Users, className: 'notif-panel__icon--store' },
  like: { icon: Heart, className: 'notif-panel__icon--order' },
  comment: { icon: MessageCircle, className: 'notif-panel__icon--store' },
  weather: { icon: CloudRain, className: 'notif-panel__icon--weather' },
  moisture: { icon: Droplet, className: 'notif-panel__icon--moisture' },
  robot: { icon: Bot, className: 'notif-panel__icon--robot' },
  mission: { icon: CheckCircle, className: 'notif-panel__icon--mission' },
  connection: { icon: Wifi, className: 'notif-panel__icon--connection' },
};

function formatTimeAgo(timestamp, t) {
  if (!timestamp) return '';
  const now = new Date();
  const then = new Date(timestamp);
  const diffMs = now - then;
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return t('dashboard.today');
  if (diffMin < 60) return `${diffMin}m`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d`;
}

function formatLocalizedNotif(notif, lang) {
  const isAr = (lang || 'ar').startsWith('ar');
  const isFr = (lang || '').startsWith('fr');

  let title = notif.title || '';
  let message = notif.message || '';

  // 1. Direct language properties if available
  if (isAr && notif.titleAr) title = notif.titleAr;
  else if (isFr && notif.titleFr) title = notif.titleFr;
  else if (!isAr && !isFr && notif.titleEn) title = notif.titleEn;

  if (isAr && notif.messageAr) message = notif.messageAr;
  else if (isFr && notif.messageFr) message = notif.messageFr;
  else if (!isAr && !isFr && notif.messageEn) message = notif.messageEn;

  // 2. Dynamic conversion for existing/legacy notifications in localStorage
  if (!isAr) {
    const rawTitle = stripEmojis(notif.title || '');
    const rawMsg = stripEmojis(notif.message || '');

    // Pack Requests
    if (rawTitle.includes('طلب باقة') || notif.category === 'pack' || notif.link?.includes('pack_requests')) {
      let packName = '';
      if (rawTitle.includes('Comprehensive') || rawTitle.includes('المواكبة') || rawTitle.includes('دقة')) {
        packName = isFr ? 'Pack VIP — Accompagnement Global' : 'Comprehensive VIP Partner';
      } else if (rawTitle.includes('Pro Field') || rawTitle.includes('الاحترافية') || rawTitle.includes('تقني')) {
        packName = isFr ? 'Pack Pro — Expert Terrain' : 'Pro Field Technician Pack';
      } else if (rawTitle.includes('DIY') || rawTitle.includes('الاستقلالية')) {
        packName = isFr ? 'Pack Autonomie (DIY)' : 'Self-Install DIY Pack';
      } else {
        const parts = rawTitle.split(':');
        packName = parts.length > 1 ? parts.slice(1).join(':').trim() : rawTitle;
      }

      title = isFr ? `Nouvelle demande de pack : ${packName}` : `New Pack Request: ${packName}`;

      const farmerMatch = rawMsg.match(/الفلاح\s*\((.*?)\)/) || rawMsg.match(/\((.*?)\)/);
      const farmer = farmerMatch ? farmerMatch[1] : 'Agriculteur';

      const farmMatch = rawMsg.match(/—\s*([^,(]*)/);
      const farm = farmMatch ? farmMatch[1].trim() : '';

      const phoneMatch = rawMsg.match(/هاتف:\s*([^,.]*)/);
      const phone = phoneMatch ? phoneMatch[1].trim() : '';

      message = isFr
        ? `L'agriculteur (${farmer}) a demandé l'adhésion au [${packName}]${farm ? ` — ${farm}` : ''}${phone ? `, Tél : ${phone}` : ''}.`
        : `Farmer (${farmer}) submitted a subscription request for [${packName}]${farm ? ` — ${farm}` : ''}${phone ? `, Contact: ${phone}` : ''}.`;
    }
    // Pack Approval / Rejection
    else if (rawTitle.includes('تهانينا') || rawTitle.includes('وافقت إدارة') || rawTitle.includes('تمت المصادقة')) {
      title = isFr ? 'Pack validé et activé avec succès' : 'Pack Subscription Approved & Activated';
      message = isFr
        ? 'L\'administration SAQYA a validé votre demande. Votre pack et ses équipements sont désormais actifs.'
        : 'SAQYA administration has approved your request. Your pack and hardware telemetry are now active.';
    }
    else if (rawTitle.includes('إشعار إداري') || rawTitle.includes('نأسف') || rawTitle.includes('رفض')) {
      title = isFr ? 'Notification administrative : Demande de pack' : 'Administrative Notice: Pack Request Update';
      message = isFr
        ? 'Votre demande de pack n\'a pas été validée à ce stade. Vous pouvez ajuster vos données et soumettre une nouvelle demande.'
        : 'Your pack subscription was not approved at this time. You may adjust your details and reapply.';
    }
    // Central System
    else if (rawTitle.includes('المنظومة الفلاحية المركزية') || notif.category === 'system') {
      title = isFr ? 'Plateforme IoT Agricole Centrale Connectée' : 'Central Agri-IoT Platform Connected';
      message = isFr
        ? 'Capteurs IoT et robots SAQYA opérationnels sur 1059 hectares à travers le Royaume.'
        : 'IoT soil sensors and SAQYA robots active across 1059 hectares in Morocco.';
    }
    // Irrigation recommendation
    else if (rawTitle.includes('توصية السقي') || notif.category === 'irrigation') {
      title = isFr ? 'Recommandation d\'irrigation intelligente du jour' : 'Daily Smart Irrigation Advisory';
      message = isFr
        ? 'Indice d\'humidité du sol optimal (48%). Démarrage du goutte-à-goutte conseillé au coucher du soleil.'
        : 'Soil moisture is optimal (48%). Drip irrigation recommended for 30 minutes at dusk.';
    }
    // Robot status
    else if (rawTitle.includes('روبوت سُقيا') || notif.category === 'robot') {
      title = isFr ? 'Robot SAQYA prêt pour la ronde' : 'SAQYA Robot Ready for Inspection';
      message = isFr
        ? 'Batterie à 94%, vannes et capteurs d\'humidité connectés avec succès.'
        : 'Battery at 94%, valves and soil moisture sensors successfully connected.';
    }
    // Marketplace order
    else if (rawTitle.includes('طلب جديد') || notif.category === 'order') {
      const prodName = rawTitle.replace('طلب جديد:', '').trim();
      title = isFr ? `Nouvelle commande : ${prodName}` : `New Store Order: ${prodName}`;
      message = isFr
        ? 'Une nouvelle commande a été enregistrée sur votre boutique vitrine.'
        : 'A new order has been placed on your store.';
    }
  }

  return {
    title: stripEmojis(title),
    message: stripEmojis(message),
  };
}

export default function NotificationPanel({ onClose }) {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || 'ar';
  const navigate = useNavigate();
  const { notifications, markAsRead, markAllAsRead, clearAll } =
    useNotifications();
  const [confirmClear, setConfirmClear] = useState(false);

  const handleClearClick = () => {
    if (confirmClear) {
      clearAll();
      setConfirmClear(false);
      onClose?.();
    } else {
      setConfirmClear(true);
    }
  };

  const handleMarkAll = () => {
    markAllAsRead();
  };

  const handleItemClick = (notif) => {
    markAsRead(notif.id);
    onClose?.();
    if (notif.link) {
      navigate(notif.link);
    } else if (notif.category === 'pack') {
      navigate('/admin?tab=pack_requests');
    } else if (notif.category === 'order' || notif.category === 'store') {
      navigate('/market?tab=mystore');
    }
  };

  return (
    <div className="notif-panel" role="dialog" aria-label={t('notifications.title')}>
      {/* Header */}
      <div className="notif-panel__header">
        <h3 className="notif-panel__title">{t('notifications.title')}</h3>
        {notifications.length > 0 && (
          <div className="notif-panel__actions">
            <button className="notif-panel__action-btn" onClick={handleMarkAll}>
              {t('notifications.markAllRead')}
            </button>
            <button
              className="notif-panel__action-btn notif-panel__action-btn--danger"
              onClick={handleClearClick}
            >
              {t('notifications.clearAll')}
            </button>
          </div>
        )}
      </div>

      {/* Confirm clear bar */}
      {confirmClear && (
        <div className="notif-panel__confirm">
          <span className="notif-panel__confirm-text">
            {t('common.confirmDelete')}
          </span>
          <button
            className="notif-panel__confirm-btn notif-panel__confirm-btn--yes"
            onClick={handleClearClick}
          >
            {t('common.yes')}
          </button>
          <button
            className="notif-panel__confirm-btn notif-panel__confirm-btn--no"
            onClick={() => setConfirmClear(false)}
          >
            {t('common.no')}
          </button>
        </div>
      )}

      {/* List */}
      <div className="notif-panel__list">
        {notifications.length === 0 ? (
          <div className="notif-panel__empty">
            <Bell size={32} />
            <span className="notif-panel__empty-text">
              {t('notifications.noNotifications')}
            </span>
          </div>
        ) : (
          notifications.map((notif) => {
            const config = categoryConfig[notif.category] || categoryConfig.connection;
            const Icon = config.icon;

            const localized = formatLocalizedNotif(notif, currentLang);

            return (
              <div
                key={notif.id}
                className={`notif-panel__item ${!notif.read ? 'notif-panel__item--unread' : ''}`}
                onClick={() => handleItemClick(notif)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') handleItemClick(notif);
                }}
              >
                <div className={`notif-panel__icon ${config.className}`}>
                  <Icon size={16} />
                </div>
                <div className="notif-panel__content">
                  <div className="notif-panel__item-title">
                    {localized.title ||
                      t(`notifications.categories.${notif.category}`, notif.category)}
                  </div>
                  {localized.message && (
                    <p className="notif-panel__item-message">{localized.message}</p>
                  )}
                  <span className="notif-panel__item-time">
                    {formatTimeAgo(notif.timestamp, t)}
                  </span>
                </div>
                {!notif.read && <div className="notif-panel__unread-dot" />}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
