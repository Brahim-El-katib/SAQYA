import SourceBadge from '../status/SourceBadge';
import './SummaryCard.css';

export default function SummaryCard({
  icon: Icon,
  icon3d,
  title,
  value,
  subtitle,
  badge,
  source,
  onClick,
  loading = false,
  className = '',
}) {
  return (
    <div
      className={`summary-card ${icon3d ? 'summary-card--3d' : ''} ${loading ? 'summary-card--loading' : ''} ${className}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      {(icon3d || Icon) && (
        <div className={`summary-card__icon-wrapper ${icon3d ? 'summary-card__icon-wrapper--3d' : ''}`}>
          {icon3d ? icon3d : typeof Icon === 'function' ? <Icon size={24} /> : Icon}
        </div>
      )}

      <div className="summary-card__content">
        <div className="summary-card__header">
          <span className="summary-card__title">{title}</span>
        </div>

        <div className="summary-card__value">
          {loading ? '...' : value ?? '—'}
        </div>

        {subtitle && (
          <div className="summary-card__subtitle">
            {loading ? '' : subtitle}
          </div>
        )}
      </div>
    </div>
  );
}
