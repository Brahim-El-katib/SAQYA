import { useTranslation } from 'react-i18next';
import { Radio, FlaskConical, CircleDot, CircleOff } from 'lucide-react';

const sourceConfig = {
  simulation: {
    icon: FlaskConical,
    labelKey: 'common.simulation',
    className: 'badge badge--simulation',
  },
  demo: {
    icon: CircleDot,
    labelKey: 'common.demo',
    className: 'badge badge--demo',
  },
  real: {
    icon: Radio,
    labelKey: 'common.real',
    className: 'badge badge--real',
  },
  unavailable: {
    icon: CircleOff,
    labelKey: 'common.unavailable',
    className: 'badge badge--warning',
  },
};

export default function SourceBadge({ source = 'simulation', visible = false }) {
  const { t } = useTranslation();
  if (!visible) return null;
  const config = sourceConfig[source] || sourceConfig.simulation;
  const Icon = config.icon;

  return (
    <span className={config.className}>
      <Icon size={12} />
      {t(config.labelKey)}
    </span>
  );
}
