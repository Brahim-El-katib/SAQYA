const STORAGE_VERSION = '1.0.0';
const STORAGE_PREFIX = 'saqya_';

const KEYS = {
  FARM: `${STORAGE_PREFIX}farm`,
  MEASUREMENTS: `${STORAGE_PREFIX}measurements`,
  MISSIONS: `${STORAGE_PREFIX}missions`,
  ROBOT_STATE: `${STORAGE_PREFIX}robot_state`,
  NOTIFICATIONS: `${STORAGE_PREFIX}notifications`,
  SETTINGS: `${STORAGE_PREFIX}settings`,
  LANGUAGE: `${STORAGE_PREFIX}language`,
  WEATHER_CACHE: `${STORAGE_PREFIX}weather_cache`,
  ACTIVITY_LOG: `${STORAGE_PREFIX}activity_log`,
  CART: `${STORAGE_PREFIX}cart`,
  ORDERS: `${STORAGE_PREFIX}orders`,
  PACK_SUBSCRIPTIONS: `${STORAGE_PREFIX}pack_subscriptions`,
  VERSION: `${STORAGE_PREFIX}version`,
};

const memoryStore = new Map();

function getStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    // fallback to memoryStore below
  }
  return {
    getItem: (key) => memoryStore.get(key) ?? null,
    setItem: (key, val) => memoryStore.set(key, String(val)),
    removeItem: (key) => memoryStore.delete(key),
    clear: () => memoryStore.clear(),
  };
}

const EMOJI_REGEX = /[\u{1F300}-\u{1FAD6}\u{2600}-\u{27BF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}]/gu;

export function stripEmojis(val) {
  if (typeof val === 'string') {
    return val.replace(EMOJI_REGEX, '').replace(/\s{2,}/g, ' ').trim();
  }
  if (Array.isArray(val)) {
    return val.map(stripEmojis);
  }
  if (val && typeof val === 'object') {
    const cleaned = {};
    for (const [k, v] of Object.entries(val)) {
      cleaned[k] = stripEmojis(v);
    }
    return cleaned;
  }
  return val;
}

function sanitizeAllStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      // Clear guest notifications and legacy seeds
      window.localStorage.removeItem('saqya_notifications_guest');

      // Clean leftover CMC demo farm if saved
      const farmRaw = window.localStorage.getItem('saqya_farm');
      if (farmRaw && (farmRaw.includes('CMC-FIELD-01') || farmRaw.includes('demo-farm'))) {
        window.localStorage.removeItem('saqya_farm');
      }

      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i);
        if (key && (key.startsWith('saqya_') || key.startsWith('saqya-'))) {
          // Remove guest notification key
          if (key === 'saqya_notifications_guest') {
            window.localStorage.removeItem(key);
            continue;
          }

          // Strip fake seeds from user notification lists
          if (key.startsWith('saqya_notifications_user_')) {
            try {
              const parsed = JSON.parse(window.localStorage.getItem(key));
              if (Array.isArray(parsed)) {
                const cleaned = parsed.filter((n) => !n.id?.startsWith('notif_farmer_seed_'));
                window.localStorage.setItem(key, JSON.stringify(cleaned));
              }
            } catch {}
          }

          const raw = window.localStorage.getItem(key);
          if (raw && EMOJI_REGEX.test(raw)) {
            try {
              const parsed = JSON.parse(raw);
              const cleaned = stripEmojis(parsed);
              window.localStorage.setItem(key, JSON.stringify(cleaned));
            } catch {
              const cleanedRaw = stripEmojis(raw);
              window.localStorage.setItem(key, cleanedRaw);
            }
          }
        }
      }
    }
  } catch (err) {
    console.warn('Failed cleaning storage emojis:', err);
  }
}

function checkVersion() {
  try {
    const storage = getStorage();
    const savedVersion = storage.getItem(KEYS.VERSION);
    if (savedVersion !== STORAGE_VERSION) {
      storage.setItem(KEYS.VERSION, STORAGE_VERSION);
    }
  } catch (e) {
    console.warn('Storage version check failed:', e);
  }
}

function safeGet(key, defaultValue = null) {
  try {
    const raw = getStorage().getItem(key);
    if (raw === null || raw === undefined) return defaultValue;
    const parsed = JSON.parse(raw);
    return stripEmojis(parsed);
  } catch (e) {
    console.warn(`Failed to parse storage key "${key}":`, e);
    return defaultValue;
  }
}

function safeSet(key, value) {
  try {
    const cleaned = stripEmojis(value);
    getStorage().setItem(key, JSON.stringify(cleaned));
    return true;
  } catch (e) {
    console.warn(`Failed to save storage key "${key}":`, e);
    return false;
  }
}

function safeRemove(key) {
  try {
    getStorage().removeItem(key);
  } catch (e) {
    console.warn(`Failed to remove storage key "${key}":`, e);
  }
}

// Initialize & migrate stored data
checkVersion();
sanitizeAllStorage();

const storageService = {
  KEYS,

  // Farm
  getFarm() {
    const farm = safeGet(KEYS.FARM, null);
    if (farm && (farm.id === 'CMC-FIELD-01' || farm.id === 'demo-farm')) {
      safeRemove(KEYS.FARM);
      return null;
    }
    return farm;
  },
  saveFarm(farm) {
    return safeSet(KEYS.FARM, farm);
  },
  deleteFarm() {
    safeRemove(KEYS.FARM);
  },

  // Measurements
  getMeasurements() {
    return safeGet(KEYS.MEASUREMENTS, []);
  },
  saveMeasurements(measurements) {
    return safeSet(KEYS.MEASUREMENTS, measurements);
  },
  addMeasurement(measurement) {
    const existing = this.getMeasurements();
    existing.push(measurement);
    return safeSet(KEYS.MEASUREMENTS, existing);
  },
  clearMeasurements() {
    safeRemove(KEYS.MEASUREMENTS);
  },

  // Missions
  getMissions() {
    return safeGet(KEYS.MISSIONS, []);
  },
  saveMissions(missions) {
    return safeSet(KEYS.MISSIONS, missions);
  },
  addMission(mission) {
    const existing = this.getMissions();
    existing.push(mission);
    return safeSet(KEYS.MISSIONS, existing);
  },

  // Robot state
  getRobotState() {
    return safeGet(KEYS.ROBOT_STATE, null);
  },
  saveRobotState(state) {
    return safeSet(KEYS.ROBOT_STATE, state);
  },

  // Notifications (Scoped strictly per User / Admin Role)
  getNotificationKey(userId = null, isAdmin = false) {
    if (isAdmin || userId === 'usr_admin_master') {
      return `${KEYS.NOTIFICATIONS}_admin`;
    }
    if (userId && userId !== 'guest-user') {
      return `${KEYS.NOTIFICATIONS}_user_${userId}`;
    }
    return `${KEYS.NOTIFICATIONS}_guest`;
  },

  getNotifications(userId = null, isAdmin = false) {
    // Guest accounts never have or accumulate persistent notifications
    if (!isAdmin && (!userId || userId === 'guest-user' || userId === 'guest')) {
      return [];
    }

    const key = this.getNotificationKey(userId, isAdmin);
    const existing = safeGet(key, null);
    if (existing !== null && Array.isArray(existing)) {
      if (isAdmin || userId === 'usr_admin_master') {
        return existing.filter((n) => n.forRole === 'admin' || n.targetRole === 'admin' || !n.recipientUserId);
      } else {
        return existing.filter((n) => !n.id?.startsWith('notif_farmer_seed_') && n.forRole !== 'admin' && n.targetRole !== 'admin');
      }
    }

    // Default system notifications for Admin ONLY
    if (isAdmin || userId === 'usr_admin_master') {
      const adminSeeds = [
        {
          id: 'notif_admin_seed_1',
          forRole: 'admin',
          category: 'system',
          title: 'المنظومة الفلاحية المركزية متصلة ومحدثة',
          message: 'محطات الاستشعار وروبوتات سُقيا تغطي 1059 هكتار عبر 6 جهات بالمغرب.',
          timestamp: new Date(Date.now() - 3600000 * 18).toISOString(),
          read: true,
        },
      ];
      safeSet(key, adminSeeds);
      return adminSeeds;
    }

    // Regular users start completely clean with 0 notifications (no fake seeds)
    safeSet(key, []);
    return [];
  },

  saveNotifications(notifications, userId = null, isAdmin = false) {
    if (!isAdmin && (!userId || userId === 'guest-user' || userId === 'guest')) {
      return false;
    }
    const key = this.getNotificationKey(userId, isAdmin);
    return safeSet(key, notifications);
  },

  addNotification(notification, userId = null, isAdmin = false) {
    // Guest accounts never receive or store persistent notifications
    if (!isAdmin && (!userId || userId === 'guest-user' || userId === 'guest')) {
      return null;
    }

    const key = this.getNotificationKey(userId, isAdmin);
    const existing = safeGet(key, []) || [];
    const newNotif = {
      id: notification.id || `notif_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      forRole: isAdmin ? 'admin' : 'user',
      read: false,
      timestamp: new Date().toISOString(),
      ...notification,
    };

    // prevent duplicates
    const isDup = existing.some(
      (n) =>
        (n.conditionKey && n.conditionKey === newNotif.conditionKey && n.conditionDate === newNotif.conditionDate) ||
        (n.id && n.id === newNotif.id)
    );
    if (!isDup) {
      existing.unshift(newNotif);
      safeSet(key, existing.slice(0, 80));
    }

    // Broadcast live event for active tabs/components
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('saqya_notification_added', {
          detail: {
            isAdmin,
            userId: userId || null,
            notif: newNotif,
          },
        })
      );
    }

    return newNotif;
  },

  addAdminNotification(notification) {
    return this.addNotification(
      {
        ...notification,
        forRole: 'admin',
        targetRole: 'admin',
      },
      'usr_admin_master',
      true
    );
  },

  addUserNotification(userId, notification) {
    if (!userId || userId === 'usr_admin_master' || userId === 'guest-user' || userId === 'guest') return null;
    return this.addNotification(
      {
        ...notification,
        forRole: 'user',
        recipientUserId: userId,
      },
      userId,
      false
    );
  },

  // Settings
  getSettings() {
    return safeGet(KEYS.SETTINGS, {
      notifications: {
        weather: true,
        moisture: true,
        robot: true,
        mission: true,
      },
    });
  },
  saveSettings(settings) {
    return safeSet(KEYS.SETTINGS, settings);
  },

  // Language
  getLanguage() {
    return safeGet(KEYS.LANGUAGE, 'ar');
  },
  saveLanguage(lang) {
    return safeSet(KEYS.LANGUAGE, lang);
  },

  // Weather cache
  getWeatherCache() {
    return safeGet(KEYS.WEATHER_CACHE, null);
  },
  saveWeatherCache(data) {
    return safeSet(KEYS.WEATHER_CACHE, {
      ...data,
      cachedAt: new Date().toISOString(),
    });
  },

  // Activity log
  getActivityLog() {
    return safeGet(KEYS.ACTIVITY_LOG, []);
  },
  addActivity(activity) {
    const existing = this.getActivityLog();
    existing.unshift({
      ...activity,
      id: `ACT-${Date.now()}`,
      timestamp: new Date().toISOString(),
    });
    // Keep last 50 activities
    if (existing.length > 50) existing.length = 50;
    return safeSet(KEYS.ACTIVITY_LOG, existing);
  },

  // Cart & Orders
  getCart() {
    return safeGet(KEYS.CART, []);
  },
  saveCart(items) {
    return safeSet(KEYS.CART, items);
  },
  clearCart() {
    return safeSet(KEYS.CART, []);
  },
  getOrders() {
    return safeGet(KEYS.ORDERS, []);
  },
  addOrder(order) {
    const existing = this.getOrders();
    existing.unshift({
      ...order,
      createdAt: new Date().toISOString(),
    });
    return safeSet(KEYS.ORDERS, existing);
  },

  // Pack Subscriptions
  getPackSubscriptions() {
    let subs = safeGet(KEYS.PACK_SUBSCRIPTIONS, null);
    if (!Array.isArray(subs) || subs.length === 0) {
      subs = [
        {
          id: 'SUB_01_PRO',
          packId: 'pack_pro',
          packName: 'الباقة الاحترافية — تقني ميداني',
          packTitle: 'طلب تركيب عتاد الروبوت ومستشعرات الرطوبة',
          price: '7,900',
          billingCycle: 'oneTime',
          customerId: 'usr_omar_souss',
          customerName: 'عمر أوعسو',
          farmName: 'ضيعة أوعسو الفلاحية (هوارة)',
          phone: '0662345678',
          province: 'سوس ماسة (هوارة)',
          notes: 'أحتاج تقني للمعاينة الميدانية وتركيب صمامات كهرومغناطيسية للري بالتنقيط',
          status: 'pending_confirmation',
          createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
        },
        {
          id: 'SUB_02_VIP',
          packId: 'pack_vip',
          packName: 'باقة المواكبة الشاملة — دقة دقة',
          packTitle: 'اشتراك سنوي ومواكبة زراعية وهيدرولوجية',
          price: '12,900',
          billingCycle: 'annual',
          customerId: 'usr_tazi_agri',
          customerName: 'محمد التازي',
          farmName: 'ضيعة التازي للحبوب والزيتون',
          phone: '0664567890',
          province: 'الغرب (سيدي قاسم)',
          notes: 'مزرعة 12 هكتار زيتون، نحتاج برمجة روبوت المسح ومحطة طقس زراعي متصلة',
          status: 'pending_confirmation',
          createdAt: new Date(Date.now() - 3600000 * 18).toISOString(),
        },
        {
          id: 'SUB_03_DIY',
          packId: 'pack_diy',
          packName: 'باقة الاستقلالية الذاتية — DIY',
          packTitle: 'شراء كيت الروبوت المفتوح المصدر',
          price: '4,900',
          billingCycle: 'oneTime',
          customerId: 'usr_driss_berkane',
          customerName: 'الحاج إدريس بناني',
          farmName: 'تعاونية بركان للحوامض',
          phone: '0663456789',
          province: 'الجهة الشرقية (بركان)',
          notes: 'تم استلام العتاد وبرمجة المتحكم وتأكيد التركيب بنجاح',
          status: 'approved',
          createdAt: new Date(Date.now() - 3600000 * 72).toISOString(),
        },
      ];
      safeSet(KEYS.PACK_SUBSCRIPTIONS, subs);
    }
    return subs;
  },
  savePackSubscription(subscription) {
    const existing = this.getPackSubscriptions();
    const newSub = {
      ...subscription,
      id: subscription.id || `SUB-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: subscription.status || 'pending_confirmation',
    };
    existing.unshift(newSub);
    safeSet(KEYS.PACK_SUBSCRIPTIONS, existing);

    // Also notify Admin about the new incoming pack request!
    this.addAdminNotification({
      category: 'pack',
      title: `طلب باقة جديد: ${newSub.packName}`,
      message: `أرسل الفلاح (${newSub.customerName || 'فلاح جديد'}) طلباً للاشتراك في [${newSub.packName}] — ${newSub.farmName || ''} (${newSub.province || ''})، هاتف: ${newSub.phone || ''}.`,
      link: '/admin?tab=pack_requests',
      conditionKey: newSub.id,
    });

    // Also record in activity log
    this.addActivity({
      type: 'pack_subscription',
      actionKey: 'activity.packSubscribed',
      title: subscription.packTitle || 'طلب اشتراك في باقة سقيا',
      details: `${subscription.customerName || 'فلاح'} — ${subscription.province || ''} (${subscription.packName || ''})`,
      status: 'success',
    });

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('saqya_pack_subscription_created', { detail: newSub }));
    }

    return newSub;
  },
  updatePackSubscription(subId, updates) {
    const existing = this.getPackSubscriptions();
    const idx = existing.findIndex((s) => s.id === subId || String(s.id) === String(subId));
    if (idx < 0) return null;
    existing[idx] = {
      ...existing[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    safeSet(KEYS.PACK_SUBSCRIPTIONS, existing);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('saqya_pack_subscription_created', { detail: existing[idx] }));
    }
    return existing[idx];
  },
  deletePackSubscription(subId) {
    const existing = this.getPackSubscriptions();
    const filtered = existing.filter((s) => s.id !== subId && String(s.id) !== String(subId));
    safeSet(KEYS.PACK_SUBSCRIPTIONS, filtered);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('saqya_pack_subscription_created', { detail: { id: subId, deleted: true } }));
    }
    return true;
  },

  // Reset all demo data
  resetAllData() {
    Object.values(KEYS).forEach((key) => {
      if (key !== KEYS.LANGUAGE && key !== KEYS.VERSION) {
        safeRemove(key);
      }
    });
  },

  // Clear temporary guest session data (resets field, robot, cart without wiping platform database)
  clearGuestData() {
    safeRemove(KEYS.CART);
    safeRemove(KEYS.FARM);
    safeRemove(KEYS.MISSIONS);
    safeRemove(KEYS.MEASUREMENTS);
    safeRemove(KEYS.ROBOT_STATE);
    safeRemove(`${KEYS.NOTIFICATIONS}_guest`);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem('saqya_guest_session');
        window.localStorage.removeItem('saqya_notifications_guest');
      }
    } catch (e) {
      console.warn('Error clearing guest storage:', e);
    }
  },


  // Export all data
  exportAllData() {
    const data = {};
    Object.entries(KEYS).forEach(([name, key]) => {
      data[name] = safeGet(key, null);
    });
    return data;
  },
};

export { storageService };
export default storageService;
