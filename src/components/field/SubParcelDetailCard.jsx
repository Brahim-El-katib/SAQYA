// ==========================================================================
// SAQYA — Simplified Sub-Parcel Detail Card
// Clean, user-friendly, uncluttered view of parcel crop, coordinates (X,Y,Z) & AI advice
// ==========================================================================

import { useTranslation } from 'react-i18next';
import {
  X,
  Droplets,
  CloudRain,
  Edit2,
  Trash2,
  Sparkles,
  Compass,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

import { getCropInfo, getCropName, getParcelDisplayName } from '../../data/cropsCatalogue';
import { calculateParcelIrrigation } from '../../services/aiIrrigationService';
import './SubParcelDetailCard.css';

export default function SubParcelDetailCard({
  parcel,
  farm,
  weather = {},
  currentMoisture = 38,
  onClose,
  onEdit,
  onDelete,
}) {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  if (!parcel) return null;

  const crop = getCropInfo(parcel.cropId);
  const localizedTitle = getParcelDisplayName(parcel, i18n.language);

  // Compute AI irrigation recommendation
  const aiRec = calculateParcelIrrigation({
    zone: {
      id: parcel.id,
      label: localizedTitle,
      x: parcel.x,
      y: parcel.y,
      z: parcel.z,
      areaM2: parcel.areaM2,
    },
    crop,
    currentMoisture: parcel.moisturePercent ?? currentMoisture,
    weather,
    soilType: farm?.soilType || 'loam',
  });

  return (
    <div className="subparcel-detail-card" onClick={(e) => e.stopPropagation()}>
      {/* Header */}
      <div className="detail-card-header">
        <div className="detail-card-title-group">
          <span className="detail-crop-icon-bubble" style={{ background: crop.bgLight, color: crop.color }}>
            <Sparkles size={16} />
          </span>
          <div>
            <h4 className="detail-parcel-title">{localizedTitle}</h4>
            <span className="detail-crop-type" style={{ color: crop.color }}>
              {getCropName(crop, i18n.language)} • {Math.round(parcel.areaM2 * 10) / 10} {isAr ? 'م²' : 'm²'}
            </span>
          </div>
        </div>

        <button type="button" className="detail-card-close" onClick={onClose} aria-label={t('common.close')}>
          <X size={18} />
        </button>
      </div>

      {/* Body */}
      <div className="detail-card-body">
        {/* Simple Coordinates Line */}
        <div className="detail-coord-line">
          <Compass size={15} className="detail-coord-icon" />
          <span>
            <strong>X:</strong> {parcel.x ?? 0}m &nbsp;•&nbsp;
            <strong>Y:</strong> {parcel.y ?? 0}m &nbsp;•&nbsp;
            <strong>Z:</strong> {parcel.z ?? 125.4}m ({isAr ? 'ارتفاع' : (i18n.language === 'en' ? 'Elev.' : 'Alt')})
          </span>
        </div>

        {/* Moisture status */}
        <div className="detail-moisture-strip">
          <span className="detail-strip-label">{isAr ? 'رطوبة التربة:' : (i18n.language === 'en' ? 'Soil Moisture:' : 'Humidité :')}</span>
          <strong className="detail-moisture-num">{parcel.moisturePercent ?? currentMoisture}%</strong>
          <span className="detail-target-hint">
            ({isAr ? 'المدى المثالي:' : (i18n.language === 'en' ? 'Target:' : 'Cible:')} {crop.minMoisture}% - {crop.maxMoisture}%)
          </span>
        </div>

        {/* Simple AI Recommendation Box */}
        <div className={`detail-ai-recommendation-box status--${aiRec.status}`}>
          <div className="ai-box-badge">
            <Sparkles size={14} />
            <span>{isAr ? 'توصية الذكاء الاصطناعي:' : (i18n.language === 'en' ? 'AI Recommendation:' : 'Recommandation IA :')}</span>
          </div>

          {aiRec.status === 'rain_delay' ? (
            <div className="ai-box-content ai-box-content--rain">
              <CloudRain size={17} />
              <span>
                {isAr
                  ? 'أمطار قادمة: تم تعليق السقي لتوفير المياه وحماية الجذور'
                  : i18n.language === 'en'
                  ? 'Rain expected: Irrigation suspended to save water'
                  : 'Pluies prévues : Arrosage suspendu pour économiser l\'eau'}
              </span>
            </div>
          ) : aiRec.recommendedLitersPerM2 > 0 ? (
            <div className="ai-box-content ai-box-content--water">
              <Droplets size={17} />
              <span>
                {isAr
                  ? `سقي ${aiRec.recommendedDripMinutes} دقيقة بالتنقيط (${aiRec.recommendedLitersPerM2} لتر/م²)`
                  : i18n.language === 'en'
                  ? `Irrigate for ${aiRec.recommendedDripMinutes} min via drip (${aiRec.recommendedLitersPerM2} L/m²)`
                  : `Arrosage ${aiRec.recommendedDripMinutes} min au goutte-à-goutte (${aiRec.recommendedLitersPerM2} L/m²)`}
              </span>
            </div>
          ) : (
            <div className="ai-box-content ai-box-content--ok">
              <CheckCircle2 size={17} />
              <span>
                {isAr
                  ? 'التربة رطبة كافياً وممتازة، لا حاجة للري الآن'
                  : i18n.language === 'en'
                  ? 'Optimal soil moisture. No irrigation needed right now'
                  : 'Humidité optimale. Aucun arrosage nécessaire'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="detail-card-footer">
        <button type="button" className="btn-detail-action btn-detail-edit" onClick={() => onEdit(parcel)}>
          <Edit2 size={14} />
          <span>{isAr ? 'تعديل المحصول' : (i18n.language === 'en' ? 'Edit Crop' : 'Modifier culture')}</span>
        </button>

        <button type="button" className="btn-detail-action btn-detail-delete" onClick={() => onDelete(parcel.id)}>
          <Trash2 size={14} />
          <span>{isAr ? 'حذف الحوض' : (i18n.language === 'en' ? 'Delete Parcel' : 'Supprimer')}</span>
        </button>
      </div>
    </div>
  );
}
