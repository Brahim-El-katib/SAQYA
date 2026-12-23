import { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import storageService from '../services/storageService';
import { useAuth } from './AuthContext';

const NotificationContext = createContext();

export function useNotifications() {
  return useContext(NotificationContext);
}

export function NotificationProvider({ children }) {
  const { user, isAdmin } = useAuth();
  const userId = user?.id || (isAdmin ? 'usr_admin_master' : 'guest-user');

  const [notifications, setNotifications] = useState(() =>
    storageService.getNotifications(userId, isAdmin)
  );
  const [toasts, setToasts] = useState([]);
  const toastTimeouts = useRef({});

  // Reload notifications whenever active user or admin status changes
  useEffect(() => {
    setNotifications(storageService.getNotifications(userId, isAdmin));
  }, [userId, isAdmin]);

  // Live listener for notifications added across app components, stores, likes, follows, offers
  useEffect(() => {
    const handleNotificationAdded = (e) => {
      const detail = e?.detail;
      if (!detail) return;
      if (isAdmin && (detail.isAdmin || detail.notif?.forRole === 'admin')) {
        setNotifications(storageService.getNotifications(userId, isAdmin));
      } else if (!isAdmin && (!detail.isAdmin && (detail.userId === userId || detail.notif?.recipientUserId === userId))) {
        setNotifications(storageService.getNotifications(userId, isAdmin));
      }
    };

    window.addEventListener('saqya_notification_added', handleNotificationAdded);
    return () => {
      window.removeEventListener('saqya_notification_added', handleNotificationAdded);
    };
  }, [userId, isAdmin]);

  useEffect(() => {
    return () => {
      Object.values(toastTimeouts.current).forEach(clearTimeout);
    };
  }, []);

  const addNotification = useCallback((notification) => {
    const newNotif = {
      id: uuidv4(),
      read: false,
      timestamp: new Date().toISOString(),
      ...notification,
    };

    setNotifications((prev) => {
      // Duplicate check
      const isDup = prev.some(
        (n) => n.conditionKey && n.conditionKey === newNotif.conditionKey && n.conditionDate === newNotif.conditionDate
      );
      if (isDup) return prev;
      const updated = [newNotif, ...prev];
      storageService.saveNotifications(updated, userId, isAdmin);
      return updated;
    });
  }, [userId, isAdmin]);

  // Send notification to another specific user (e.g. from Admin to Farmer)
  const sendNotificationToUser = useCallback((targetUserId, notification) => {
    if (!targetUserId) return;
    storageService.addUserNotification(targetUserId, notification);
    // If we happen to be that user, also update local state
    if (targetUserId === userId) {
      setNotifications((prev) => [notification, ...prev]);
    }
  }, [userId]);

  // Send notification to Admin (e.g. from Farmer requesting pack)
  const sendNotificationToAdmin = useCallback((notification) => {
    storageService.addAdminNotification(notification);
    if (isAdmin) {
      setNotifications((prev) => [notification, ...prev]);
    }
  }, [isAdmin]);

  const markAsRead = useCallback((id) => {
    setNotifications((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
      storageService.saveNotifications(updated, userId, isAdmin);
      return updated;
    });
  }, [userId, isAdmin]);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => {
      const updated = prev.map((n) => ({ ...n, read: true }));
      storageService.saveNotifications(updated, userId, isAdmin);
      return updated;
    });
  }, [userId, isAdmin]);

  const clearAll = useCallback(() => {
    setNotifications([]);
    storageService.saveNotifications([], userId, isAdmin);
  }, [userId, isAdmin]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Toast system
  const showToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = uuidv4();
    setToasts((prev) => [...prev, { id, message, type }]);
    toastTimeouts.current[id] = setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
      delete toastTimeouts.current[id];
    }, duration);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    if (toastTimeouts.current[id]) {
      clearTimeout(toastTimeouts.current[id]);
      delete toastTimeouts.current[id];
    }
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        addNotification,
        sendNotificationToUser,
        sendNotificationToAdmin,
        markAsRead,
        markAllAsRead,
        clearAll,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}
