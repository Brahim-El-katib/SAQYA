// ==========================================================================
// SAQYA — Parcel Inspector & Exact (X, Y, Z) Coordinates & AI Irrigation Modal
// Displays micro-parcel crop, topographic elevation, GPS & AI water dosage
// ==========================================================================

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  X,
  MapPin,
  Droplets,
  CloudRain,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Play,
  Compass,
} from 'lucide-react';

import { DEFAULT_CROPS_LIST, getCropInfo, getCropName, getCropDesc } from '../../data/cropsCatalogue';
import { calculateParcelIrrigation } from '../../services/aiIrrigationService';
import { getMoistureColor, getMoistureLabel } from '../../features/weather/services/recommendationEngine';
import './ParcelInspectorModal.css';

export default function ParcelInspectorModal({
  zone,
  farm,
  currentMoisture = 38,
  weather = {},
  onClose,
  onUpdateCrop,
  onStartIrrigation,
}) {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  const [selectedCropId, setSelectedCropId] = useState(zone?.cropId || 'tomato');
  const [isIrrigating, setIsIrrigating] = useState(false);
  const [irrigationSuccess, setIrrigationSuccess] = useState(false);

  const crop = getCropInfo(selectedCropId);

  // Compute live AI Irrigation recommendation
  const aiRec = calculateParcelIrrigation({
    zone,
    crop,
    currentMoisture,
    weather,
    soilType: farm?.soilType || 'loam',
  });

  const handleCropChange = (e) => {
    const newCropId = e.target.value;
    setSelectedCropId(newCropId);
    if (onUpdateCrop && zone?.label) {
      onUpdateCrop(zone.label, newCropId);
    }
  };

  const handleTriggerIrrigation = () => {
    setIsIrrigating(true);
    setTimeout(() => {
      setIsIrrigating(false);
      setIrrigationSuccess(true);
      if (onStartIrrigation) {
        onStartIrrigation(zone, aiRec);
      }
      setTimeout(() => setIrrigationSuccess(false), 3000);
    }, 900);
  };

  if (!zone) return null;

  return (
    <div className="parcel-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="parcel-modal-container" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="parcel-modal-header">
          <div className="parcel-header-info">
            <span className="parcel-badge-tag">{zone.label}</span>
            <div>
              <h3 className="parcel-title">
                {isAr ? `القطاع ${zone.label}` : (i18n.language === 'en' ? `Sector ${zone.label}` : `Secteur ${zone.label}`)}
                <span className="parcel-crop-chip" style={{ background: crop.bgLight, color: crop.color, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: crop.color, display: 'inline-block' }} />
                  <span>{getCropName(crop, i18n.language)}</span>
                </span>
              </h3>
              <p className="parcel-subtitle">
                {isAr
                  ? `حوض زراعي مصغر • المساحة: ${zone.areaM2 || 1} م²`
                  : (i18n.language === 'en' ? `Micro-parcel plot • Area: ${zone.areaM2 || 1} m²` : `Micro-parcelle agricole • Surface: ${zone.areaM2 || 1} m²`)}
              </p>
            </div>
          </div>

          <button type="button" className="parcel-modal-close" onClick={onClose} aria-label={t('common.close')}>
            <X size={20} />
          </button>
        </div>

        <div className="parcel-modal-body">
          {/* Coordinates Bar (X, Y, Z) */}
          <div className="parcel-coordinates-card">
            <div className="coordinates-header">
              <Compass size={17} className="coord-icon" />
              <strong>{isAr ? 'الإحداثيات الدقيقة والموقع الطبوغرافي' : (i18n.language === 'en' ? 'Precision Coordinates & Altitude' : 'Coordonnées de précision & Altitude')}</strong>
            </div>

            <div className="coordinates-grid">
              <div className="coord-box">
                <span className="coord-label">X ({isAr ? 'أفقي' : (i18n.language === 'en' ? 'East-West' : 'Est-Ouest')})</span>
                <strong className="coord-val">{zone.x?.toFixed(2)} {isAr ? 'م' : 'm'}</strong>
              </div>

              <div className="coord-box">
                <span className="coord-label">Y ({isAr ? 'عمودي' : (i18n.language === 'en' ? 'South-North' : 'Sud-Nord')})</span>
                <strong className="coord-val">{zone.y?.toFixed(2)} {isAr ? 'م' : 'm'}</strong>
              </div>

              <div className="coord-box coord-box--elevation">
                <span className="coord-label">Z ({isAr ? 'الارتفاع الطبوغرافي' : (i18n.language === 'en' ? 'Elevation' : 'Altitude')})</span>
                <strong className="coord-val">{zone.z?.toFixed(2)} {isAr ? 'م' : 'm'}</strong>
              </div>

              <div className="coord-box coord-box--gps">
                <span className="coord-label">GPS Lat / Lng</span>
                <span className="coord-gps-text">
                  {zone.center?.[0]?.toFixed(5)}°, {zone.center?.[1]?.toFixed(5)}°
                </span>
              </div>
            </div>
          </div>

          {/* Micro-Parcel Crop Selector */}
          <div className="parcel-crop-section">
            <div className="section-label-row">
              <span className="section-title">
                {isAr ? 'المحصول المزروع بهذا القطاع' : (i18n.language === 'en' ? 'Crop Planted in this Sector' : 'Culture implantée dans ce secteur')}
              </span>
              <span className="crop-kc-badge">
                Kc: {crop.kc} • {isAr ? `جذور ${crop.rootDepthCm} سم` : (i18n.language === 'en' ? `Roots ${crop.rootDepthCm}cm` : `Racines ${crop.rootDepthCm}cm`)}
              </span>
            </div>

            <div className="crop-selector-wrap">
              <select className="crop-select-dropdown" value={selectedCropId} onChange={handleCropChange}>
                {DEFAULT_CROPS_LIST.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.icon} {getCropName(c, i18n.language)} ({isAr ? 'رطوبة مثالية' : (i18n.language === 'en' ? 'Ideal moisture' : 'Humidité idéale')}: {c.minMoisture}% - {c.maxMoisture}%)
                  </option>
                ))}
              </select>
            </div>

            <p className="crop-desc-note">{getCropDesc(crop, i18n.language)}</p>
          </div>

          {/* Current Soil Moisture Metric */}
          <div className="parcel-moisture-bar">
            <div className="moisture-meta-left">
              <Droplets size={18} style={{ color: getMoistureColor(aiRec.status === 'excess' ? 'excess' : currentMoisture < 25 ? 'low' : currentMoisture < 40 ? 'moderate' : 'sufficient') }} />
              <div>
                <span className="meta-label">{isAr ? 'رطوبة التربة الحالية' : (i18n.language === 'en' ? 'Current Soil Moisture' : 'Humidité actuelle du sol')}</span>
                <div className="meta-val-row">
                  <strong className="moisture-percent-text">{currentMoisture}%</strong>
                  <span
                    className="moisture-badge-status"
                    style={{
                      background: getMoistureColor(currentMoisture < 25 ? 'low' : currentMoisture < 40 ? 'moderate' : currentMoisture >= crop.maxMoisture ? 'excess' : 'sufficient'),
                      color: '#ffffff',
                    }}
                  >
                    {getMoistureLabel(currentMoisture < 25 ? 'low' : currentMoisture < 40 ? 'moderate' : currentMoisture >= crop.maxMoisture ? 'excess' : 'sufficient', t)}
                  </span>
                </div>
              </div>
            </div>

            <div className="moisture-target-range">
              <span className="target-label">{isAr ? 'المدى المطلوب للمحصول' : 'Plage cible'}</span>
              <strong className="target-val">{crop.minMoisture}% – {crop.maxMoisture}%</strong>
            </div>
          </div>

          {/* AI Smart Irrigation Recommendation Card */}
          <div className={`parcel-ai-rec-card ai-status--${aiRec.status}`}>
            <div className="ai-rec-header">
              <div className="ai-rec-title-wrap">
                <Sparkles size={18} className="ai-sparkle-icon" />
                <h4 className="ai-title">{isAr ? 'توصية الذكاء الاصطناعي للري' : (i18n.language === 'en' ? 'AI Irrigation Recommendation' : 'Recommandation IA d\'irrigation')}</h4>
              </div>

              {aiRec.status === 'rain_delay' ? (
                <span className="ai-badge-status status--rain">
                  <CloudRain size={14} />
                  <span>{isAr ? 'تأجيل: أمطار قادمة' : (i18n.language === 'en' ? 'Delayed: Rain expected' : 'Report : Pluie prévue')}</span>
                </span>
              ) : aiRec.status === 'urgent' ? (
                <span className="ai-badge-status status--urgent">
                  <AlertTriangle size={14} />
                  <span>{isAr ? 'ري عاجل وضروري' : (i18n.language === 'en' ? 'Urgent Irrigation Required' : 'Arrosage urgent')}</span>
                </span>
              ) : aiRec.status === 'needed' ? (
                <span className="ai-badge-status status--needed">
                  <Droplets size={14} />
                  <span>{isAr ? 'ري مستحسن' : (i18n.language === 'en' ? 'Irrigation Recommended' : 'Arrosage requis')}</span>
                </span>
              ) : (
                <span className="ai-badge-status status--optimal">
                  <CheckCircle2 size={14} />
                  <span>{isAr ? 'التربة مكتفية وممتازة' : (i18n.language === 'en' ? 'Optimal Soil Moisture' : 'Sol satisfait')}</span>
                </span>
              )}
            </div>

            {/* Numbers: Liters & Duration */}
            <div className="ai-numbers-row">
              <div className="ai-stat-pill">
                <span className="ai-stat-label">{isAr ? 'كمية الماء الموصى بها' : (i18n.language === 'en' ? 'Recommended Dose' : 'Dose recommandée')}</span>
                <strong className="ai-stat-val">
                  {aiRec.recommendedLitersPerM2} <small>{isAr ? 'L/م²' : 'L/m²'}</small>
                </strong>
                <span className="ai-stat-sub">({aiRec.totalParcelLiters} {isAr ? 'لتر للقطعة' : (i18n.language === 'en' ? 'L / plot' : 'L / parcelle')})</span>
              </div>

              <div className="ai-stat-pill">
                <span className="ai-stat-label">{isAr ? 'مدة الري بالتنقيط' : (i18n.language === 'en' ? 'Drip Duration' : 'Durée goutte-à-goutte')}</span>
                <strong className="ai-stat-val">
                  {aiRec.recommendedDripMinutes} <small>{isAr ? 'دقيقة' : 'min'}</small>
                </strong>
                <span className="ai-stat-sub">{isAr ? 'موزعات 4 L/h' : 'Goutteurs 4 L/h'}</span>
              </div>

              <div className="ai-stat-pill">
                <span className="ai-stat-label">{isAr ? 'توقعات الطقس' : (i18n.language === 'en' ? 'Weather & Rain' : 'Météo & Pluie')}</span>
                <strong className="ai-stat-val">
                  {weather.precipitationProbability ?? 0}% <small>{isAr ? 'مطر' : (i18n.language === 'en' ? 'rain' : 'pluie')}</small>
                </strong>
                <span className="ai-stat-sub">{weather.tempMax ?? 28}°C | {weather.precipitationSum ?? 0} mm</span>
              </div>
            </div>

            {/* Reasoning text */}
            <div className="ai-reasoning-box">
              <p>{isAr ? aiRec.reasonAr : (i18n.language === 'en' ? (aiRec.reasonEn || aiRec.reasonFr) : aiRec.reasonFr)}</p>
            </div>

            {/* Actions */}
            <div className="ai-actions-row">
              {aiRec.status !== 'rain_delay' && aiRec.recommendedLitersPerM2 > 0 ? (
                <button
                  type="button"
                  className="btn-trigger-irrigation"
                  onClick={handleTriggerIrrigation}
                  disabled={isIrrigating || irrigationSuccess}
                >
                  <Play size={16} />
                  <span>
                    {isIrrigating
                      ? (isAr ? 'جارٍ تشغيل الصمامات...' : (i18n.language === 'en' ? 'Opening valves...' : 'Activation des vannes...'))
                      : irrigationSuccess
                      ? (isAr ? 'تم تشغيل الري بنجاح!' : (i18n.language === 'en' ? 'Irrigation activated!' : 'Irrigation lancée !'))
                      : (isAr ? `بدء الري بالتنقيط (${aiRec.recommendedDripMinutes} دقيقة)` : (i18n.language === 'en' ? `Start Drip (${aiRec.recommendedDripMinutes} min)` : `Démarrer (${aiRec.recommendedDripMinutes} min)`))}
                  </span>
                </button>
              ) : (
                <div className="water-saved-alert">
                  <CheckCircle2 size={16} />
                  <span>
                    {isAr
                      ? `تم توفير ${aiRec.waterSavedLiters || 4} لتر من المياه بفضل قرار الذكاء الاصطناعي`
                      : i18n.language === 'en'
                      ? `${aiRec.waterSavedLiters || 4} L of water conserved thanks to AI decision`
                      : `${aiRec.waterSavedLiters || 4} L d'eau économisés grâce à la décision IA`}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
