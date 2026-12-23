import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import './FarmForm.css';

export default function FarmForm({ initialData, onSave, onCancel }) {
  const { t } = useTranslation();
  const [name, setName] = useState(initialData?.name || '');
  const [cropType, setCropType] = useState(initialData?.cropType || '');
  const [soilType, setSoilType] = useState(initialData?.soilType || '');
  const [irrigationMethod, setIrrigationMethod] = useState(initialData?.irrigationMethod || '');
  const [error, setError] = useState('');

  const cropKeys = ['wheat', 'barley', 'corn', 'tomato', 'olive', 'citrus', 'vegetables', 'alfalfa', 'other'];
  const soilKeys = ['clay', 'sandy', 'loam', 'silt', 'chalky', 'peat', 'other'];
  const irrigationKeys = ['drip', 'sprinkler', 'flood', 'furrow', 'pivot', 'manual', 'other'];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(t('errors.invalidInput'));
      return;
    }
    setError('');
    onSave({
      name: name.trim(),
      cropType: cropType || null,
      soilType: soilType || null,
      irrigationMethod: irrigationMethod || null,
    });
  };

  return (
    <div className="farm-form-modal" role="dialog" aria-modal="true">
      <div className="farm-form-card">
        <div className="farm-form-header">
          <h3 className="farm-form-title">
            {initialData?.name ? t('field.editField') : t('field.addField')}
          </h3>
          <button
            type="button"
            className="btn-close"
            onClick={onCancel}
            aria-label={t('common.close')}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-secondary)' }}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="farm-form-body">
            <div className="form-group">
              <label className="form-label" htmlFor="farm-name-input">
                {t('field.fieldName')} *
              </label>
              <input
                id="farm-name-input"
                className="form-input"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                placeholder={t('field.fieldNamePlaceholder')}
                required
              />
              {error && <span className="form-error">{error}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="crop-type-select">
                {t('field.cropType')}
              </label>
              <select
                id="crop-type-select"
                className="form-select"
                value={cropType}
                onChange={(e) => setCropType(e.target.value)}
              >
                <option value="">{t('field.cropTypes.none')}</option>
                {cropKeys.map((k) => (
                  <option key={k} value={k}>
                    {t(`field.cropTypes.${k}`)}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="soil-type-select">
                {t('field.soilType')}
              </label>
              <select
                id="soil-type-select"
                className="form-select"
                value={soilType}
                onChange={(e) => setSoilType(e.target.value)}
              >
                <option value="">{t('field.soilTypes.none')}</option>
                {soilKeys.map((k) => (
                  <option key={k} value={k}>
                    {t(`field.soilTypes.${k}`)}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="irrigation-select">
                {t('field.irrigationMethod')}
              </label>
              <select
                id="irrigation-select"
                className="form-select"
                value={irrigationMethod}
                onChange={(e) => setIrrigationMethod(e.target.value)}
              >
                <option value="">{t('field.irrigationMethods.none')}</option>
                {irrigationKeys.map((k) => (
                  <option key={k} value={k}>
                    {t(`field.irrigationMethods.${k}`)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="farm-form-footer">
            <button type="button" className="btn-secondary" onClick={onCancel}>
              {t('common.cancel')}
            </button>
            <button type="submit" className="btn-primary">
              {t('common.save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
