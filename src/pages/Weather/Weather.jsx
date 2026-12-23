import { useState, useEffect, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  RotateCw,
  AlertTriangle,
  Info,
  Calendar,
  Sparkles,
  Compass,
} from 'lucide-react';

import Weather3DIcon from '../../components/common/Weather3DIcon';
import Metric3DIcon from '../../components/common/Metric3DIcon';
import { useFarm } from '../../contexts/FarmContext';
import { useNotifications } from '../../contexts/NotificationContext';
import storageService from '../../services/storageService';
import { fetchWeather } from '../../features/weather/services/weatherApi';
import { generateRecommendations } from '../../features/weather/services/recommendationEngine';
import { DEMO_CENTER } from '../../data/demoField';
import './Weather.css';

export default function Weather() {
  const { t, i18n } = useTranslation();
  const { farm } = useFarm();
  const { showToast } = useNotifications();

  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [measurements, setMeasurements] = useState([]);

  // Farm coordinates or CMC Demo coordinates
  const coordinates = useMemo(() => {
    if (farm?.boundary?.geometry?.coordinates?.[0]?.[0]) {
      const p = farm.boundary.geometry.coordinates[0][0];
      return { lat: p[1], lng: p[0], isDemo: false };
    }
    return { lat: DEMO_CENTER.lat, lng: DEMO_CENTER.lng, isDemo: true };
  }, [farm]);

  // Load weather
  const loadWeather = useCallback(
    async (forceRefresh = false) => {
      setLoading(true);
      setError(null);

      try {
        if (!forceRefresh) {
          const cached = storageService.getWeatherCache();
          if (cached && Date.now() - new Date(cached.cachedAt).getTime() < 30 * 60 * 1000) {
            setWeather(cached);
            setLoading(false);
            return;
          }
        }

        const data = await fetchWeather(coordinates.lat, coordinates.lng);
        setWeather(data);
        storageService.saveWeatherCache(data);
        setLoading(false);
      } catch (err) {
        console.error('Weather load error:', err);
        setError(t('weather.fetchError'));
        setLoading(false);
      }
    },
    [coordinates, t]
  );

  useEffect(() => {
    loadWeather();
    setMeasurements(storageService.getMeasurements());
  }, [loadWeather]);

  const handleManualRefresh = () => {
    loadWeather(true);
    showToast(t('common.refresh'), 'info');
  };

  // Recommendations
  const recommendations = useMemo(() => {
    return generateRecommendations(weather, measurements, farm, t);
  }, [weather, measurements, farm, t]);

  // Day Name helper
  const getDayName = (dateStr) => {
    const d = new Date(dateStr);
    const locale = i18n.language === 'ar' ? 'ar-MA' : i18n.language === 'en' ? 'en-US' : 'fr-FR';
    return d.toLocaleDateString(locale, {
      weekday: 'short',
    });
  };

  return (
    <div className="weather-page">
      {/* Header */}
      <div className="weather-header">
        <div>
          <h1 className="weather-header__title">{t('weather.title')}</h1>
          {farm?.name && (
            <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
              {farm.name}
            </span>
          )}
        </div>

        <div className="weather-header__actions">
          <button
            className="btn-tool"
            onClick={handleManualRefresh}
            disabled={loading}
            aria-label={t('weather.refreshWeather')}
          >
            <RotateCw size={16} className={loading ? 'animate-spin' : ''} />
            <span>{t('weather.refreshWeather')}</span>
          </button>
        </div>
      </div>

      {/* Loading state */}
      {loading && !weather && (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-secondary)' }}>
          <RotateCw className="animate-spin" size={32} style={{ margin: '0 auto 12px' }} />
          <p>{t('weather.fetchingWeather')}</p>
        </div>
      )}

      {/* Error state */}
      {error && !weather && (
        <div
          style={{
            padding: '2rem',
            textAlign: 'center',
            background: 'var(--color-critical-bg)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid rgba(201, 103, 85, 0.3)',
          }}
        >
          <AlertTriangle size={32} color="var(--color-critical)" style={{ margin: '0 auto 8px' }} />
          <p style={{ color: 'var(--color-critical)', fontWeight: 'bold' }}>{error}</p>
          <button className="btn-primary" onClick={() => loadWeather(true)} style={{ marginTop: 12 }}>
            {t('common.retry')}
          </button>
        </div>
      )}

      {/* Weather Content */}
      {weather && (
        <>
          {/* Current Weather Card */}
          <div className="current-weather-card">
            <div className="current-weather__main">
              <div className="current-weather__icon-wrap">
                <Weather3DIcon condition={weather.current.condition} size={68} />
              </div>

              <div>
                <div className="current-weather__temp">
                  {Math.round(weather.current.temperature)}°C
                </div>
                <div className="current-weather__condition">
                  {t(`weather.conditions.${weather.current.condition}`)}
                </div>
                <div className="current-weather__feels">
                  {t('weather.feelsLike')}: {Math.round(weather.current.feelsLike)}°C
                </div>
              </div>
            </div>

            <div className="current-weather__details-grid">
              <div className="weather-detail-box">
                <div className="weather-detail-box__top">
                  <Metric3DIcon type="droplet" size={24} />
                  <span className="weather-detail-box__label">{t('weather.humidity')}</span>
                </div>
                <span className="weather-detail-box__val">{weather.current.humidity}%</span>
              </div>

              <div className="weather-detail-box">
                <div className="weather-detail-box__top">
                  <Metric3DIcon type="wind" size={24} />
                  <span className="weather-detail-box__label">{t('weather.windSpeed')}</span>
                </div>
                <span className="weather-detail-box__val">
                  {Math.round(weather.current.windSpeed)} {t('common.kmh')}
                </span>
              </div>

              <div className="weather-detail-box">
                <div className="weather-detail-box__top">
                  <Metric3DIcon type="rain-gauge" size={24} />
                  <span className="weather-detail-box__label">{t('weather.precipitation')}</span>
                </div>
                <span className="weather-detail-box__val">
                  {weather.current.precipitation} {t('common.mm')}
                </span>
              </div>
            </div>
          </div>

          {/* 7-Day Forecast */}
          <div className="forecast-card">
            <h2 className="forecast-title">{t('weather.sevenDayForecast')}</h2>
            <div className="forecast-grid">
              {weather.daily.map((day, idx) => (
                <div key={day.date || idx} className="forecast-day-box">
                  <span className="forecast-day-name">{getDayName(day.date)}</span>
                  <span className="forecast-date">
                    {new Date(day.date).toLocaleDateString([], { month: 'numeric', day: 'numeric' })}
                  </span>
                  <div className="forecast-icon">
                    <Weather3DIcon condition={day.condition} size={36} />
                  </div>
                  <div className="forecast-temps">
                    <span className="temp-max">{Math.round(day.tempMax)}°</span>
                    <span className="temp-min">{Math.round(day.tempMin)}°</span>
                  </div>
                  {day.precipitationProbability !== undefined && (
                    <span className="forecast-rain-prob">
                      <Metric3DIcon type="droplet" size={12} />
                      <span>{day.precipitationProbability}%</span>
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Agricultural Indicators & Recommendations Grid */}
          <div className="weather-split-grid">
            {/* Agricultural Indicators Card */}
            <div className="dashboard-card">
              <div className="dashboard-card__header">
                <div className="dashboard-card__title-wrap">
                  <Sparkles size={20} color="var(--color-primary)" />
                  <h3 className="dashboard-card__title">{t('weather.agriculturalIndicators')}</h3>
                </div>
              </div>
              <div className="dashboard-card__body">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                  <div className="detail-row">
                    <span className="detail-label">{t('weather.evapotranspiration')}</span>
                    <span className="detail-value">
                      {weather.daily[0]?.evapotranspiration
                        ? `${weather.daily[0].evapotranspiration} mm/day`
                        : t('common.unavailable')}
                    </span>
                  </div>

                  <div className="detail-row">
                    <span className="detail-label">{t('weather.windInfo')}</span>
                    <span className="detail-value">
                      {Math.round(weather.daily[0]?.windSpeedMax || 0)} {t('common.kmh')}
                    </span>
                  </div>

                  <div className="detail-row">
                    <span className="detail-label">{t('weather.rainfallOutlook')}</span>
                    <span className="detail-value">
                      {weather.daily.slice(0, 3).reduce((sum, d) => sum + (d.precipitationSum || 0), 0).toFixed(1)}{' '}
                      {t('common.mm')} (3 {t('dashboard.today')})
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Recommendations */}
            <div className="dashboard-card">
              <div className="dashboard-card__header">
                <div className="dashboard-card__title-wrap" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Metric3DIcon type="robot" size={22} />
                  <h3 className="dashboard-card__title">{t('weather.recommendations')}</h3>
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
          </div>
        </>
      )}
    </div>
  );
}
