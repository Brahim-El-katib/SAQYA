import './ToggleSwitch.css';

export default function ToggleSwitch({ checked, onChange, label, id, disabled = false }) {
  const switchId = id || `switch-${Math.random().toString(36).substring(2, 9)}`;

  return (
    <label className="toggle-switch" htmlFor={switchId}>
      <input
        type="checkbox"
        id={switchId}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
      />
      <span className="toggle-switch__slider" />
      {label && <span className="toggle-switch__label">{label}</span>}
    </label>
  );
}
