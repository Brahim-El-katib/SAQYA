// ============================================================================
// SAQYA App 1 — PHP Backend API Client Service
// Seamlessly communicates with PHP / MySQL / SQLite Backend (http://localhost:8000)
// Fallback to local storage engine if backend server is not running
// ============================================================================

import storageService from './storageService';

const DEFAULT_API_BASE = 'http://localhost:8000';
const TOKEN_KEY = 'saqya_auth_token';

class BackendApiService {
  constructor() {
    this.baseUrl = (typeof process !== 'undefined' && process.env?.VITE_API_URL) || DEFAULT_API_BASE;
  }

  getToken() {
    try {
      return localStorage.getItem(TOKEN_KEY) || null;
    } catch {
      return null;
    }
  }

  setToken(token) {
    try {
      if (token) {
        localStorage.setItem(TOKEN_KEY, token);
      } else {
        localStorage.removeItem(TOKEN_KEY);
      }
    } catch (e) {
      console.warn('Error saving token:', e);
    }
  }

  clearToken() {
    this.setToken(null);
  }

  /**
   * Unified HTTP Request handler with Bearer Authorization
   */
  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}/${endpoint.replace(/^\//, '')}`;
    const token = this.getToken();

    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    };

    const config = {
      ...options,
      headers,
    };

    if (config.body && typeof config.body === 'object') {
      config.body = JSON.stringify(config.body);
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.error || `HTTP ${response.status} Request failed`);
      }

      return data;
    } catch (err) {
      // Re-throw with clean message
      throw new Error(err.message || 'فشل الاتصال بخادم سُقيا (PHP Backend)');
    }
  }

  // --------------------------------------------------------------------------
  // 1. Authentication (المصادقة والحسابات)
  // --------------------------------------------------------------------------

  async register({ email, password, fullName, phone, province, farmName, username }) {
    const res = await this.request('api/auth/register', {
      method: 'POST',
      body: { email, password, fullName, phone, province, farmName, username },
    });

    if (res?.data?.token) {
      this.setToken(res.data.token);
    }
    return res;
  }

  async login({ email, password }) {
    const res = await this.request('api/auth/login', {
      method: 'POST',
      body: { email, password },
    });

    if (res?.data?.token) {
      this.setToken(res.data.token);
    }
    return res;
  }

  async getProfile() {
    return this.request('api/auth/me');
  }

  async updateProfile(updates) {
    return this.request('api/auth/profile', {
      method: 'PUT',
      body: updates,
    });
  }

  logout() {
    this.clearToken();
  }

  // --------------------------------------------------------------------------
  // 2. Farm & Parcels (أرضي والضيعة الفلاحية)
  // --------------------------------------------------------------------------

  async getFarm() {
    return this.request('api/farm');
  }

  async saveFarm(farmData) {
    return this.request('api/farm', {
      method: 'POST',
      body: farmData,
    });
  }

  // --------------------------------------------------------------------------
  // 3. Robot & Soil IoT Telemetry (الروبوت ومجسات الرطوبة)
  // --------------------------------------------------------------------------

  async getRobotStatus() {
    return this.request('api/robot/status');
  }

  async getSoilTelemetry() {
    return this.request('api/robot/telemetry');
  }

  async recordSoilTelemetry(reading) {
    return this.request('api/robot/telemetry', {
      method: 'POST',
      body: reading,
    });
  }

  async getRobotMissions() {
    return this.request('api/robot/missions');
  }

  // --------------------------------------------------------------------------
  // 4. Pack Subscriptions (طلبات الباقات)
  // --------------------------------------------------------------------------

  async getPackSubscriptions() {
    return this.request('api/packs');
  }

  async submitPackSubscription(subscription) {
    return this.request('api/packs', {
      method: 'POST',
      body: subscription,
    });
  }

  // --------------------------------------------------------------------------
  // 5. Notifications (الإشعارات والتنبيهات)
  // --------------------------------------------------------------------------

  async getNotifications() {
    return this.request('api/notifications');
  }

  async markNotificationAsRead(notifId) {
    return this.request('api/notifications', {
      method: 'PUT',
      body: { id: notifId },
    });
  }
}

export const backendApi = new BackendApiService();
export default backendApi;
