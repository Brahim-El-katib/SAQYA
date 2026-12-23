import { useTranslation } from 'react-i18next';
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  X,
} from 'lucide-react';
import { useNotifications } from '../../contexts/NotificationContext';
import './Toast.css';

const typeConfig = {
  success: { icon: CheckCircle },
  error: { icon: XCircle },
  warning: { icon: AlertTriangle },
  info: { icon: Info },
};

export default function Toast() {
  const { t } = useTranslation();
  const { toasts, dismissToast } = useNotifications();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" role="status" aria-live="polite">
      {toasts.map((toast) => {
        const config = typeConfig[toast.type] || typeConfig.info;
        const Icon = config.icon;

        return (
          <div key={toast.id} className={`toast toast--${toast.type || 'info'}`}>
            <Icon className="toast__icon" size={20} />
            <span className="toast__message">{toast.message}</span>
            <button
              className="toast__close"
              onClick={() => dismissToast(toast.id)}
              aria-label={t('common.close')}
            >
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
