import { useEffect, useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Bot,
  CloudSun,
  Droplet,
  ArrowRight,
  ArrowLeft,
  Calendar,
  AlertTriangle,
  Info,
  Clock,
  Sparkles,
  Maximize2,
} from 'lucide-react';
import { MapContainer, TileLayer, Polygon, CircleMarker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

import { useFarm } from '../../contexts/FarmContext';
import { useRobot } from '../../contexts/RobotContext';
import { useAuth } from '../../contexts/AuthContext';
import SummaryCard from '../../components/cards/SummaryCard';
import Metric3DIcon from '../../components/common/Metric3DIcon';
import Weather3DIcon from '../../components/common/Weather3DIcon';
import storageService from '../../services/storageService';
import { fetchWeather } from '../../features/weather/services/weatherApi';
import {
  generateRecommendations,
  getMoistureColor,
} from '../../features/weather/services/recommendationEngine';
import { DEMO_CENTER } from '../../data/demoField';
import { getFarmDisplayName } from '../../data/cropsCatalogue';
import './Dashboard.css';

export default function Dashboard() {
  const { t, i18n } = useTranslation();
  const { farm } = useFarm();
  const robot = useRobot();
  const isRtl = i18n.language === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [measurements, setMeasurements] = useState([]);
  const [activities, setActivities] = useState([]);

  // Fetch measurements & activities
  useEffect(() => {
    setMeasurements(storageService.getMeasurements());
    setActivities(storageService.getActivityLog().slice(0, 5));
  }, [robot.measurementsCount, robot.operatingState]);

  // Fetch weather data
  useEffect(() => {
    let active = true;
    const lat = farm?.boundary?.geometry?.coordinates?.[0]?.[0]?.[1] || DEMO_CENTER.lat;
    const lng = farm?.boundary?.geometry?.coordinates?.[0]?.[0]?.[0] || DEMO_CENTER.lng;

    const cached = storageService.getWeatherCache();
    if (cached && Date.now() - new Date(cached.cachedAt).getTime() < 30 * 60 * 1000) {
      setWeather(cached);
      setWeatherLoading(false);
    } else {
      setWeatherLoading(true);
      fetchWeather(lat, lng)
        .then((data) => {
          if (active) {
            setWeather(data);
            storageService.saveWeatherCache(data);
            setWeatherLoading(false);
          }
        })
        .catch((err) => {
          console.warn('Weather fetch warning:', err);
          if (active) setWeatherLoading(false);
        });
    }

    return () => {
      active = false;
    };
  }, [farm]);

  // Derived state
  const farmAreaText = useMemo(() => {
    if (!farm) return t('field.noVerifiedBoundary');
    if (farm.areaSquareMeters >= 10000) {
      const ha = (farm.areaSquareMeters / 10000).toFixed(2);
      return `${ha} ${t('common.hectare')}`;
    }
    return `${Math.round(farm.areaSquareMeters)} ${t('common.sqm')}`;
  }, [farm, t]);

  // Real measurements filter for honest telemetry presentation
  const realMeasurements = useMemo(() => {
    return (measurements || []).filter((m) => m.source === 'real');
  }, [measurements]);

  const lastInspectionText = useMemo(() => {
    if (!realMeasurements || realMeasurements.length === 0) {
      return t('dashboard.noInspection');
    }
    const latest = realMeasurements[realMeasurements.length - 1];
    const date = new Date(latest.timestamp);
    const locale = i18n.language === 'ar' ? 'ar-MA' : i18n.language === 'en' ? 'en-US' : 'fr-FR';
    return date.toLocaleDateString(locale, {
      month: 'short',
      day: 'numeric',
    });
  }, [realMeasurements, i18n.language, t]);

  const lastInspectionSubtitle = useMemo(() => {
    if (!realMeasurements || realMeasurements.length === 0) {
      return t('dashboard.noMeasurementsAvailable');
    }
    return `${realMeasurements.length} ${t('field.inspectedPoints')}`;
  }, [realMeasurements, t]);

  const recommendations = useMemo(() => {
    return generateRecommendations(weather, measurements, farm, t);
  }, [weather, measurements, farm, t]);

  // Map Center and bounds
  const mapCenter = useMemo(() => {
    if (farm?.boundary?.geometry?.coordinates?.[0]?.[0]) {
      const p = farm.boundary.geometry.coordinates[0][0];
      return [p[1], p[0]];
    }
    return [DEMO_CENTER.lat, DEMO_CENTER.lng];
  }, [farm]);

  const polygonPositions = useMemo(() => {
    if (farm?.boundary?.geometry?.coordinates?.[0]) {
      return farm.boundary.geometry.coordinates[0].map((coord) => [coord[1], coord[0]]);
    }
    return [];
  }, [farm]);

  // Today formatted date
  const todayFormatted = useMemo(() => {
    const now = new Date();
    const locale = i18n.language === 'ar' ? 'ar-MA' : i18n.language === 'en' ? 'en-US' : 'fr-FR';
    return now.toLocaleDateString(locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }, [i18n.language]);

  return (
    <div className="dashboard">
      {/* Welcome Header */}
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-header__title">
            {farm && getFarmDisplayName(farm, i18n.language)
              ? `${t('app.welcome')}، ${getFarmDisplayName(farm, i18n.language)}`
              : t('app.welcome')}
          </h1>
          <p className="dashboard-header__subtitle">
            {t('app.welcomeMessage')}
          </p>
        </div>
        <div className="dashboard-header__date">
          <Calendar size={14} style={{ display: 'inline', marginInlineEnd: 6, verticalAlign: 'middle' }} />
          {todayFormatted}
        </div>
      </div>

      {/* 4 Summary Cards with 3D Tactile Icons */}
      <div className="dashboard-grid-cards">
        <SummaryCard
          icon3d={<Metric3DIcon type="map-pin" size={32} />}
          title={t('dashboard.farmArea')}
          value={farmAreaText}
          subtitle={farm ? `${t('common.perimeter')}: ${Math.round(farm.perimeterMeters || 0)} ${t('common.meters')}` : undefined}
        />

        <SummaryCard
          icon3d={<Metric3DIcon type="droplet" size={32} />}
          title={t('dashboard.lastInspection')}
          value={lastInspectionText}
          subtitle={lastInspectionSubtitle}
        />

        <SummaryCard
          icon3d={<Metric3DIcon type="robot" size={32} />}
          title={t('dashboard.robotStatus')}
          value={t('dashboard.robotNotConnected')}
          subtitle={t('dashboard.batteryUnavailable')}
        />

        <SummaryCard
          icon3d={<Weather3DIcon condition={weather?.current?.condition || 'clear'} size={34} />}
          title={t('dashboard.weatherSummary')}
          value={weather?.current?.temperature !== undefined ? `${Math.round(weather.current.temperature)}°C` : '—'}
          subtitle={weather?.current?.condition ? t(`weather.conditions.${weather.current.condition}`) : undefined}
          loading={weatherLoading}
        />
      </div>

      {/* Main Grid: Field Preview + Robot & Weather Widgets */}
      <div className="dashboard-main-grid">
        {/* Left Column: Field Overview */}
        <div className="dashboard-card">
          <div className="dashboard-card__header">
            <div className="dashboard-card__title-wrap">
              <MapPin size={20} color="var(--color-primary)" />
              <h2 className="dashboard-card__title">{t('dashboard.fieldPreview')}</h2>
            </div>
            <Link to="/field" className="btn-link">
              <span>{t('dashboard.openFullMap')}</span>
              <Maximize2 size={16} />
            </Link>
          </div>

          <div className="dashboard-card__body">
            {farm && polygonPositions.length > 0 ? (
              <div className="field-preview-map">
                <MapContainer
                  center={mapCenter}
                  zoom={19}
                  scrollWheelZoom={false}
                  zoomControl={false}
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution="&copy; OpenStreetMap"
                  />
                  <Polygon
                    positions={polygonPositions}
                    pathOptions={{
                      color: '#244C39',
                      fillColor: '#6D9976',
                      fillOpacity: 0.25,
                      weight: 2,
                    }}
                  />
                  {realMeasurements.map((m) => (
                    <CircleMarker
                      key={m.id}
                      center={[m.coordinates.latitude, m.coordinates.longitude]}
                      radius={6}
                      pathOptions={{
                        color: '#FFFFFF',
                        weight: 1.5,
                        fillColor: getMoistureColor(m.moistureStatus),
                        fillOpacity: 0.9,
                      }}
                    />
                  ))}
                </MapContainer>
              </div>
            ) : (
              <div className="field-preview-empty">
                <MapPin size={40} strokeWidth={1.5} />
                <p>{t('field.noVerifiedBoundary')}</p>
                <Link to="/field" className="btn-primary" style={{ padding: '8px 18px', textDecoration: 'none' }}>
                  {t('dashboard.createFarm')}
                </Link>
              </div>
            )}

            <div className="field-preview-footer">
              <div className="moisture-legend-mini">
                <span>
                  <span className="moisture-legend-dot" style={{ background: '#6D9976' }} />
                  {t('field.moisture.sufficient')}
                </span>
                <span>
                  <span className="moisture-legend-dot" style={{ background: '#D9A441' }} />
                  {t('field.moisture.moderate')}
                </span>
                <span>
                  <span className="moisture-legend-dot" style={{ background: '#C96755' }} />
                  {t('field.moisture.low')}
                </span>
                <span>
                  <span className="moisture-legend-dot" style={{ background: '#69A8B7' }} />
                  {t('field.moisture.excess')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Robot & Recommendations */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xl)' }}>
          {/* Robot Summary Widget */}
          <div className="dashboard-card">
            <div className="dashboard-card__header">
              <div className="dashboard-card__title-wrap">
                <Bot size={20} color="var(--color-primary)" />
                <h2 className="dashboard-card__title">{t('robot.title')}</h2>
              </div>
              <Link to="/robot" className="btn-link">
                <span>{t('dashboard.openRobot')}</span>
                <ArrowIcon size={16} />
              </Link>
            </div>
            <div className="dashboard-card__body">
              <div className="robot-summary-widget">
                <div className="robot-state-row">
                  <span className="robot-state-label">{t('robot.operatingState')}</span>
                  <span className="robot-state-val">
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: '#758078',
                      }}
                    />
                    {t('robot.robotNotConnected')}
                  </span>
                </div>

                <div className="robot-state-row">
                  <span className="robot-state-label">{t('robot.batteryLevel')}</span>
                  <span className="robot-state-val" style={{ color: 'var(--color-text-secondary)', fontWeight: 500 }}>
                    {t('robot.batteryUnavailable')}
                  </span>
                </div>

                <div className="robot-state-row">
                  <span className="robot-state-label">{t('robot.missionProgress')}</span>
                  <span className="robot-state-val" style={{ color: 'var(--color-text-secondary)', fontWeight: 500 }}>
                    {t('dashboard.noActiveMission')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Recommendations Card */}
          <div className="dashboard-card">
            <div className="dashboard-card__header">
              <div className="dashboard-card__title-wrap" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Metric3DIcon type="robot" size={22} />
                <h2 className="dashboard-card__title">{t('dashboard.recommendations')}</h2>
              </div>
            </div>
            <div className="dashboard-card__body">
              {recommendations.length > 0 ? (
                <div className="recommendations-list">
                  {recommendations.map((rec) => (
                    <div
                      key={rec.id}
                      className={`recommendation-item recommendation-item--${rec.type}`}
                    >
                      {rec.type === 'warning' ? (
                        <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                      ) : (
                        <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                      )}
                      <div className="recommendation-item__text">
                        <div>{rec.message}</div>
                        <span className="recommendation-item__badge">{rec.sourceLabel}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                  {t('dashboard.noRecommendations')}
                </div>
              )}
            </div>
          </div>

          {/* Recent Activity Mini Timeline */}
          <div className="dashboard-card">
            <div className="dashboard-card__header">
              <div className="dashboard-card__title-wrap">
                <Clock size={20} color="var(--color-primary)" />
                <h2 className="dashboard-card__title">{t('dashboard.recentActivity')}</h2>
              </div>
            </div>
            <div className="dashboard-card__body">
              {activities.length > 0 ? (
                <div className="activity-timeline">
                  {activities.map((act) => (
                    <div key={act.id} className="activity-item">
                      <div className="activity-item__dot" />
                      <span className="activity-item__text">
                        {t(`activity.${act.type}`, act.type)}
                      </span>
                      <span className="activity-item__time">
                        {new Date(act.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                  {t('common.noData')}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
