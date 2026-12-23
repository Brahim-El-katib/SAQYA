// ==========================================================================
// SAQYA — Sub-Parcel Crop Selection & Attribution Modal
// Allows farmers to choose vegetables/fruits for drawn sub-parcels with clean UI
// ==========================================================================

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  X,
  Check,
  Sparkles,
  Tag,
} from 'lucide-react';

import { DEFAULT_CROPS_LIST, getCropInfo, getCropName } from '../../data/cropsCatalogue';
import './SubParcelCropModal.css';

export default function SubParcelCropModal({
  isOpen,
  initialData,
  calculatedArea = 0,
  calculatedCoords = { x: 0, y: 0, z: 125.4 },
  onSave,
  onClose,
}) {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const isEn = i18n.language === 'en';

  const [selectedCropId, setSelectedCropId] = useState(initialData?.cropId || 'potato');
  const [customName, setCustomName] = useState(
    initialData?.name || (isAr ? 'حوض البطاطس' : (isEn ? 'Potato Parcel' : 'Parcelle de pommes de terre'))
  );

  const selectedCrop = getCropInfo(selectedCropId);

  const handleSelectCrop = (crop) => {
    setSelectedCropId(crop.id);
    if (!initialData?.name || initialData.name.startsWith('حوض') || initialData.name.startsWith('Parcelle') || initialData.name.endsWith('Parcel')) {
      const cName = getCropName(crop, i18n.language);
      setCustomName(isAr ? `حوض ${cName}` : (isEn ? `${cName} Parcel` : `Parcelle de ${cName}`));
    }
  };

  const handleConfirm = (e) => {
    e.preventDefault();
    if (!selectedCropId) return;

    const defaultCropName = getCropName(selectedCrop, i18n.language);
    const fallbackName = isAr ? `حوض ${defaultCropName}` : (isEn ? `${defaultCropName} Parcel` : `Parcelle ${defaultCropName}`);

    onSave({
      id: initialData?.id || `subparcel_${Date.now()}`,
      name: customName.trim() || fallbackName,
      nameAr: `حوض ${selectedCrop.nameAr || defaultCropName}`,
      nameFr: `Parcelle de ${(selectedCrop.nameFr || defaultCropName).toLowerCase()}`,
      nameEn: `${selectedCrop.nameEn || defaultCropName} Parcel`,
      cropId: selectedCropId,
      areaM2: initialData?.areaM2 || calculatedArea || 1,
      x: initialData?.x ?? calculatedCoords.x,
      y: initialData?.y ?? calculatedCoords.y,
      z: initialData?.z ?? calculatedCoords.z,
      polygon: initialData?.polygon || [],
      center: initialData?.center || [0, 0],
    });
  };

  if (!isOpen) return null;

  return (
    <div className="subparcel-modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="subparcel-modal-container" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="subparcel-modal-header">
          <div className="subparcel-title-wrap">
            <span className="subparcel-modal-icon" style={{ background: selectedCrop.bgLight, color: selectedCrop.color }}>
              <Sparkles size={18} />
            </span>
            <div>
              <h3 className="subparcel-modal-title">
                {initialData
                  ? (isAr ? 'تعديل الحوض الزراعي' : (isEn ? 'Edit Sub-Parcel' : 'Modifier la parcelle'))
                  : (isAr ? 'تحديد محصول الحوض الزراعي' : (isEn ? 'Assign Crop to Sub-Parcel' : 'Attribuer la culture de la parcelle'))}
              </h3>
              <p className="subparcel-modal-sub">
                {isAr
                  ? 'اختر نوع الخضار أو الفواكه المزروعة في هذه القطعة من أرضك'
                  : (isEn ? 'Select the crop planted in this micro-parcel of your field' : 'Sélectionnez le légume ou fruit planté dans cette parcelle')}
              </p>
            </div>
          </div>

          <button type="button" className="subparcel-close-btn" onClick={onClose} aria-label={t('common.close')}>
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <form className="subparcel-modal-body" onSubmit={handleConfirm}>
          {/* Quick Stats: Area & Coordinates */}
          <div className="subparcel-stats-strip">
            <div className="stat-strip-box">
              <span className="stat-strip-label">{isAr ? 'المساحة المحسوبة' : (isEn ? 'Calculated Area' : 'Surface calculée')}</span>
              <strong className="stat-strip-val">
                {Math.round((initialData?.areaM2 || calculatedArea) * 10) / 10} <small>{isAr ? 'م²' : 'm²'}</small>
              </strong>
            </div>

            <div className="stat-strip-box">
              <span className="stat-strip-label">{isAr ? 'الإحداثيات الدقيقة' : (isEn ? 'Coordinates' : 'Coordonnées')}</span>
              <strong className="stat-strip-val stat-strip-val--coord">
                X:{calculatedCoords.x}m • Y:{calculatedCoords.y}m • Z:{calculatedCoords.z}m
              </strong>
            </div>
          </div>

          {/* Name Input */}
          <div className="subparcel-form-group">
            <label className="subparcel-label" htmlFor="subparcel-name-input">
              <Tag size={14} />
              <span>{isAr ? 'اسم الحوض أو القطعة:' : (isEn ? 'Sub-Parcel Name:' : 'Nom de la parcelle :')}</span>
            </label>
            <input
              id="subparcel-name-input"
              type="text"
              className="subparcel-input"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder={isAr ? 'مثال: حوض البطاطس، حوض مطيشة، قطعة النعناع...' : (isEn ? 'e.g. Potato Parcel, Tomato Plot...' : 'Ex: Parcelle de tomates...')}
              required
            />
          </div>

          {/* Crops Grid */}
          <div className="subparcel-form-group">
            <label className="subparcel-label">
              <Sparkles size={14} />
              <span>{isAr ? 'اختر الخضار أو الفواكه المزروعة:' : (isEn ? 'Select crop:' : 'Choisissez la culture :')}</span>
            </label>

            <div className="crops-selection-grid">
              {DEFAULT_CROPS_LIST.map((crop) => {
                const isSelected = selectedCropId === crop.id;
                return (
                  <button
                    key={crop.id}
                    type="button"
                    className={`crop-picker-card ${isSelected ? 'active' : ''}`}
                    onClick={() => handleSelectCrop(crop)}
                    style={{
                      borderColor: isSelected ? crop.color : undefined,
                      background: isSelected ? crop.bgLight : undefined,
                    }}
                  >
                    <span style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: crop.color, display: 'inline-block', margin: '4px auto' }} />
                    <span className="crop-picker-name">{getCropName(crop, i18n.language)}</span>
                    <span className="crop-picker-kc">Kc: {crop.kc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Crop Agronomic Hint */}
          <div className="crop-hint-box" style={{ borderColor: selectedCrop.color }}>
            <div className="crop-hint-header">
              <span className="crop-hint-title" style={{ color: selectedCrop.color, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: selectedCrop.color }} />
                <span>{isAr ? selectedCrop.nameAr : selectedCrop.nameFr}</span>
              </span>
              <span className="crop-moisture-tag">
                {isAr ? `الرطوبة المثالية: ${selectedCrop.minMoisture}% - ${selectedCrop.maxMoisture}%` : `Humidité cible: ${selectedCrop.minMoisture}% - ${selectedCrop.maxMoisture}%`}
              </span>
            </div>
            <p className="crop-hint-desc">{isAr ? selectedCrop.descAr : selectedCrop.descFr}</p>
          </div>

          {/* Footer Actions */}
          <div className="subparcel-modal-footer">
            <button type="button" className="btn-cancel" onClick={onClose}>
              {t('common.cancel')}
            </button>
            <button type="submit" className="btn-confirm-subparcel">
              <Check size={18} />
              <span>{isAr ? 'حفظ الحوض في الأرض' : 'Enregistrer la parcelle'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
