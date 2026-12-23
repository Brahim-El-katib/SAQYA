// ==========================================================================
// SAQYA — AI Smart Irrigation Advisor Component
// Micro-parcel breakdown, weather scenarios (Rain/Heat) & Water Conservation KPIs
// ==========================================================================

import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Sparkles,
  Droplets,
  CloudRain,
  Sun,
  Flame,
  CheckCircle2,
  AlertTriangle,
  Compass,
  ArrowRight,
  ArrowLeft,
  Sliders,
  Play,
  RotateCcw,
} from 'lucide-react';

import Weather3DIcon from '../common/Weather3DIcon';
import Metric3DIcon from '../common/Metric3DIcon';
import { getCropInfo, getCropName } from '../../data/cropsCatalogue';
import { calculateFieldIrrigationPlan } from '../../services/aiIrrigationService';
import { getMoistureColor, getMoistureLabel } from '../../features/weather/services/recommendationEngine';
import './AiIrrigationAdvisor.css';

export default function AiIrrigationAdvisor({
  farm,
  zones = [],
  measurements = [],
  weather = {},
  cropsMap = {},
  onSelectZone,
  onApplyPlan,
}) {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const isFr = i18n.language === 'fr';

  // Weather Scenario: 'live' | 'rain' (الشتاء) | 'heat' (موجة حرارة / شركي)
  const [scenario, setScenario] = useState('live');
  const [filterStatus, setFilterStatus] = useState('all');

  // Compute effective weather based on chosen simulation scenario
  const effectiveWeather = useMemo(() => {
    if (scenario === 'rain') {
      return {
        tempMax: 21,
        precipitationSum: 8.5,
        precipitationProbability: 85,
        et0: 2.1,
        condition: 'rain',
      };
    }
    if (scenario === 'heat') {
      return {
        tempMax: 38,
        precipitationSum: 0,
        precipitationProbability: 0,
        et0: 6.8,
        condition: 'clear',
      };
    }
    // Live weather from Open-Meteo or defaults
    return {
      tempMax: weather.daily?.[0]?.tempMax ?? 28,
      precipitationSum: weather.daily?.[0]?.precipitationSum ?? 0,
      precipitationProbability: weather.daily?.[0]?.precipitationProbability ?? 10,
      et0: weather.daily?.[0]?.evapotranspiration ?? 4.2,
      condition: weather.current?.condition ?? 'clear',
    };
  }, [scenario, weather]);

  // Compute complete field AI Irrigation plan
  const plan = useMemo(() => {
    return calculateFieldIrrigationPlan(farm, zones, measurements, effectiveWeather, cropsMap);
  }, [farm, zones, measurements, effectiveWeather, cropsMap]);

  // Filtered parcels list
  const filteredParcels = useMemo(() => {
    if (filterStatus === 'all') return plan.parcels;
    if (filterStatus === 'irrigate') {
      return plan.parcels.filter((p) => p.status === 'urgent' || p.status === 'needed');
    }
    if (filterStatus === 'rain') {
      return plan.parcels.filter((p) => p.status === 'rain_delay');
    }
    if (filterStatus === 'optimal') {
      return plan.parcels.filter((p) => p.status === 'optimal' || p.status === 'excess');
    }
    return plan.parcels;
  }, [plan.parcels, filterStatus]);

  return (
    <div className="ai-advisor-panel">
      {/* Header with Title and Weather Scenario Toggle */}
      <div className="ai-advisor-header">
        <div className="ai-header-title-wrap">
          <div className="ai-badge-icon ai-orb-badge-3d">
            <Metric3DIcon type="robot" size={38} />
          </div>
          <div>
            <h2 className="ai-advisor-title">
              {isAr
                ? 'مستشار الذكاء الاصطناعي للري والمحاصيل'
                : isFr
                ? 'Conseiller IA Irrigation & Parcelles'
                : 'AI Irrigation & Parcel Advisor'}
            </h2>
            <p className="ai-advisor-subtitle">
              {isAr
                ? 'حسابات هيدرو-زراعية دقيقة حسب نوع كل محصول، رطوبة التربة، وتوقعات الأمطار'
                : isFr
                ? 'Calculs hydro-agronomiques selon chaque culture, humidité et prévisions météo'
                : 'Precision hydro-agronomic calculations tailored to each crop, soil moisture, and rainfall forecast'}
            </p>
          </div>
        </div>

        {/* Weather Scenario Simulator Switcher */}
        <div className="weather-scenario-box">
          <span className="scenario-label">
            <Sliders size={14} />
            <span>{isAr ? 'سيناريو الطقس:' : 'Scénario météo :'}</span>
          </span>

          <div className="scenario-pills-group">
            <button
              type="button"
              className={`btn-scenario ${scenario === 'live' ? 'active' : ''}`}
              onClick={() => setScenario('live')}
              title={isAr ? 'الطقس الفعلي الحالي' : 'Météo en direct'}
            >
              <Weather3DIcon condition="clear" size={16} />
              <span>{isAr ? 'الطقس الفعلي' : 'En direct'}</span>
            </button>

            <button
              type="button"
              className={`btn-scenario btn-scenario--rain ${scenario === 'rain' ? 'active' : ''}`}
              onClick={() => setScenario('rain')}
              title={isAr ? 'محاكاة توقعات أمطار وشتاء قادم' : 'Simulation météo pluvieuse'}
            >
              <Weather3DIcon condition="rain" size={16} />
              <span>{isAr ? 'محاكاة الشتاء (أمطار)' : 'Pluie (8mm)'}</span>
            </button>

            <button
              type="button"
              className={`btn-scenario btn-scenario--heat ${scenario === 'heat' ? 'active' : ''}`}
              onClick={() => setScenario('heat')}
              title={isAr ? 'محاكاة موجة حرارة وشركي' : 'Simulation vague de chaleur'}
            >
              <Metric3DIcon type="flame" size={16} />
              <span>{isAr ? 'محاكاة شركي (38°C)' : 'Canicule (38°C)'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Dynamic Scenario Alert Banner */}
      {scenario === 'rain' && (
        <div className="scenario-alert-banner banner--rain">
          <CloudRain size={20} />
          <div>
            <strong>{isAr ? 'تنبيه الشتاء والأمطار القادمة (8.5 مم / احتمال 85٪)' : 'Alerte Pluie (8.5 mm / probabilité 85%)'}</strong>
            <p>
              {isAr
                ? 'قام الذكاء الاصطناعي بتعليق الري تلقائياً في كافة القطاعات لتوفير المياه وحماية جذور المحاصيل من الاختناق والتعفن.'
                : 'L\'IA a automatiquement suspendu l\'irrigation sur l\'ensemble des parcelles pour économiser l\'eau et protéger les racines.'}
            </p>
          </div>
        </div>
      )}

      {scenario === 'heat' && (
        <div className="scenario-alert-banner banner--heat">
          <Flame size={20} />
          <div>
            <strong>{isAr ? 'تنبيه موجة حرارة ورياح الشركي (38°C / تبخر 6.8 مم/يوم)' : 'Alerte Canicule & Chergui (38°C / ETP 6.8 mm/j)'}</strong>
            <p>
              {isAr
                ? 'قام الذكاء الاصطناعي بزيادة جرعات الري بنسبة +25٪ لمحاصيل الطماطم والخيار لتعويض التبخر السريع ومنع الإجهاد الحراري.'
                : 'L\'IA a augmenté les apports d\'eau de +25% sur tomates et concombres pour compenser l\'évapotranspiration et éviter le stress hydrique.'}
            </p>
          </div>
        </div>
      )}

      {/* AI Key Metrics Bar with 3D Tactile Cards */}
      <div className="ai-kpi-grid">
        <div className="ai-kpi-card ai-kpi-card--3d kpi-water">
          <div className="kpi-3d-icon-wrap">
            <Metric3DIcon type="droplet" size={44} />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">{isAr ? 'إجمالي الماء الموصى به' : 'Volume d\'eau total requis'}</span>
            <div className="kpi-value-row">
              <strong className="kpi-value">{plan.totalWaterRecommendedLiters}</strong>
              <span className="kpi-unit">{isAr ? 'لتر لليوم' : 'Litres / jour'}</span>
            </div>
            <span className="kpi-sub">
              {isAr ? `توزيع على ${zones.length} قطاعات` : `Réparti sur ${zones.length} parcelles`}
            </span>
          </div>
        </div>

        <div className="ai-kpi-card ai-kpi-card--3d kpi-savings">
          <div className="kpi-3d-icon-wrap">
            <Metric3DIcon type="eco-shield" size={44} />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">{isAr ? 'نسبة المياه الموفرة بالذكاء الاصطناعي' : 'Économie d\'eau réalisée par l\'IA'}</span>
            <div className="kpi-value-row">
              <strong className="kpi-value val-emerald">
                {plan.waterSavingsPercent}%
              </strong>
              <span className="kpi-unit">({plan.totalWaterSavedLiters} L)</span>
            </div>
            <span className="kpi-sub">
              {isAr ? 'مقارنة بالري التقليدي العشوائي' : 'Par rapport à l\'arrosage classique'}
            </span>
          </div>
        </div>

        <div className="ai-kpi-card ai-kpi-card--3d kpi-weather">
          <div className="kpi-3d-icon-wrap">
            <Weather3DIcon condition={effectiveWeather.condition === 'rain' ? 'rain' : 'partlyCloudy'} size={44} />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">{isAr ? 'توقعات الأمطار والحرارة' : 'Précipitations & Température'}</span>
            <div className="kpi-value-row">
              <strong className="kpi-value">{effectiveWeather.precipitationProbability}%</strong>
              <span className="kpi-unit">({effectiveWeather.precipitationSum} mm)</span>
            </div>
            <span className="kpi-sub">
              {effectiveWeather.tempMax}°C • ET0: {effectiveWeather.et0} mm/j
            </span>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Parcels Grid */}
      <div className="ai-parcels-section">
        <div className="parcels-toolbar">
          <div className="parcels-filter-tabs">
            <button
              type="button"
              className={`btn-filter-tab ${filterStatus === 'all' ? 'active' : ''}`}
              onClick={() => setFilterStatus('all')}
            >
              {isAr ? 'كافة القطاعات' : 'Toutes les parcelles'}
            </button>
            <button
              type="button"
              className={`btn-filter-tab ${filterStatus === 'irrigate' ? 'active' : ''}`}
              onClick={() => setFilterStatus('irrigate')}
            >
              <Droplets size={13} style={{ display: 'inline', marginInlineEnd: 4, verticalAlign: 'middle' }} />
              <span>{isAr ? 'تحتاج رياً' : 'À irriguer'}</span>
            </button>
            <button
              type="button"
              className={`btn-filter-tab ${filterStatus === 'rain' ? 'active' : ''}`}
              onClick={() => setFilterStatus('rain')}
            >
              <CloudRain size={13} style={{ display: 'inline', marginInlineEnd: 4, verticalAlign: 'middle' }} />
              <span>{isAr ? 'مؤجلة بسبب المطر' : 'Suspendu (pluie)'}</span>
            </button>
            <button
              type="button"
              className={`btn-filter-tab ${filterStatus === 'optimal' ? 'active' : ''}`}
              onClick={() => setFilterStatus('optimal')}
            >
              <CheckCircle2 size={13} style={{ display: 'inline', marginInlineEnd: 4, verticalAlign: 'middle' }} />
              <span>{isAr ? 'مكتفية' : 'Optimal'}</span>
            </button>
          </div>

          {onApplyPlan && plan.totalWaterRecommendedLiters > 0 && (
            <button
              type="button"
              className="btn-apply-ai-plan"
              onClick={() => onApplyPlan(plan)}
            >
              <Play size={15} />
              <span>{isAr ? 'تطبيق خطة الري المقترحة' : 'Appliquer le plan d\'irrigation'}</span>
            </button>
          )}
        </div>

        {/* Parcels Cards Grid */}
        <div className="ai-parcels-grid">
          {filteredParcels.map((p) => {
            const crop = p.crop;
            const isRainDelay = p.status === 'rain_delay';
            const isUrgent = p.status === 'urgent';
            const isNeeded = p.status === 'needed';

            return (
              <div
                key={p.zoneId || p.zoneLabel}
                className={`ai-parcel-card ${isRainDelay ? 'card--rain' : isUrgent ? 'card--urgent' : isNeeded ? 'card--needed' : 'card--optimal'}`}
                onClick={() => onSelectZone && onSelectZone(zones.find((z) => z.label === p.zoneLabel))}
                role="button"
                tabIndex={0}
              >
                {/* Parcel Card Header */}
                <div className="parcel-card-header">
                  <div className="parcel-tag-and-crop">
                    <span className="parcel-zone-pill">{p.zoneLabel}</span>
                    <span className="parcel-crop-name" style={{ color: crop.color, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: crop.color, display: 'inline-block' }} />
                      <span>{getCropName(crop, i18n.language)}</span>
                    </span>
                  </div>

                  <span className="parcel-coordinates-badge" title="Coordonnées X, Y, Z">
                    X:{p.zoneCoordinates.x}m Y:{p.zoneCoordinates.y}m Z:{p.zoneCoordinates.z}m
                  </span>
                </div>

                {/* Moisture & Soil Status */}
                <div className="parcel-card-body">
                  <div className="parcel-metric-row">
                    <span className="metric-text">{isAr ? 'الرطوبة الحالية:' : 'Humidité actuelle :'}</span>
                    <strong
                      className="metric-val"
                      style={{ color: getMoistureColor(isUrgent ? 'low' : isNeeded ? 'moderate' : 'sufficient') }}
                    >
                      {p.currentMoisture}%
                    </strong>
                    <small className="target-hint">({isAr ? 'المطلوب' : 'cible'}: {crop.minMoisture}%)</small>
                  </div>

                  {/* Recommendation Box */}
                  <div className="parcel-recommendation-box">
                    {isRainDelay ? (
                      <div className="rec-text rec-text--rain">
                        <CloudRain size={16} />
                        <span>{isAr ? 'تعليق الري: أمطار قادمة' : (i18n.language === 'en' ? 'Irrigation suspended: Rain expected' : 'Irrigation suspendue : Pluie')}</span>
                      </div>
                    ) : p.recommendedLitersPerM2 > 0 ? (
                      <div className="rec-text rec-text--irrigate">
                        <Droplets size={16} />
                        <span>
                          {p.recommendedLitersPerM2} L/م² • {p.recommendedDripMinutes} {isAr ? 'دقيقة بالتنقيط' : 'min goutte-à-goutte'}
                        </span>
                      </div>
                    ) : (
                      <div className="rec-text rec-text--optimal">
                        <CheckCircle2 size={16} />
                        <span>{isAr ? 'التربة رطبة كافياً وممتازة' : (i18n.language === 'en' ? 'Optimal soil moisture' : 'Humidité optimale')}</span>
                      </div>
                    )}
                  </div>

                  {/* Short reasoning snippet */}
                  <p className="parcel-short-reason">
                    {isAr ? p.reasonAr : (i18n.language === 'en' ? (p.reasonEn || p.reasonFr) : p.reasonFr)}
                  </p>
                </div>

                {/* Footer link */}
                <div className="parcel-card-footer">
                  <span className="footer-action-text">
                    {isAr ? 'معاينة وفحص القطعة' : 'Inspecter la parcelle'}
                  </span>
                  {isAr ? <ArrowLeft size={14} /> : <ArrowRight size={14} />}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
