// ==========================================================================
// SAQYA — Field Definition & Parcel Geodesic Workshop Modal
// Integrates Morocco Geocoding, Esri Satellite Imagery, Live Zones Grid & Turf.js
// ==========================================================================

import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  MapContainer,
  TileLayer,
  Marker,
  Rectangle,
  Polygon,
  CircleMarker,
  Tooltip,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import * as turf from '@turf/turf';
import {
  X,
  MapPin,
  Search,
  Navigation,
  Grid,
  PenTool,
  Check,
  Info,
  Sparkles,
  AlertCircle,
  HelpCircle,
  Sliders,
  Satellite,
  Map as MapIcon,
} from 'lucide-react';

import {
  getFieldBounds,
  generateZoneList,
  generateGridGeoJSON,
  searchMoroccoLocation,
  MOROCCO_DEFAULT_CENTER,
} from '../../services/fieldGeometryService';
import './FieldDefinitionModal.css';

// Custom Animated GPS Center Marker Icon
const centerPinIcon = L.divIcon({
  className: 'saqya-center-pin',
  html: `
    <div class="saqya-pin-beacon"></div>
    <div class="saqya-pin-head">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
        <circle cx="12" cy="10" r="3"/>
      </svg>
    </div>
  `,
  iconSize: [36, 44],
  iconAnchor: [18, 42],
  popupAnchor: [0, -42],
});

// Map Controller for smooth flyTo transitions
function MapController({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.flyTo(center, zoom || 17, { duration: 1.2 });
    }
  }, [center, zoom, map]);
  return null;
}

// Map Event Handler for clicks
function MapEventHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

export default function FieldDefinitionModal({ initialData, onSave, onCancel }) {
  const { t, i18n } = useTranslation();

  // Mode: 'grid' (parametric dimensions + zones) or 'polygon' (freehand drawing)
  const [mode, setMode] = useState(initialData?.grid ? 'grid' : 'grid');

  // Base Map Layer: 'satellite' or 'street'
  const [mapLayer, setMapLayer] = useState('satellite');

  // Search & Geolocation State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [searchStatus, setSearchStatus] = useState('');

  // Initial Center computation
  const initialCenter = useMemo(() => {
    if (initialData?.grid?.lat && initialData?.grid?.lng) {
      return [initialData.grid.lat, initialData.grid.lng];
    }
    if (initialData?.boundary?.geometry?.coordinates?.[0]?.[0]) {
      const firstCoord = initialData.boundary.geometry.coordinates[0][0];
      return [firstCoord[1], firstCoord[0]]; // [lat, lng]
    }
    return [MOROCCO_DEFAULT_CENTER.lat, MOROCCO_DEFAULT_CENTER.lng];
  }, [initialData]);

  // Center Marker position (for grid mode)
  const [centerPin, setCenterPin] = useState(initialCenter);
  const [mapZoom, setMapZoom] = useState(17);

  // Grid Dimensions & Configuration
  const [widthMeters, setWidthMeters] = useState(initialData?.grid?.width_m || 60);
  const [heightMeters, setHeightMeters] = useState(initialData?.grid?.height_m || 45);
  const [numRows, setNumRows] = useState(initialData?.grid?.n_rows || 6);
  const [numCols, setNumCols] = useState(initialData?.grid?.n_cols || 8);
  const [threshold, setThreshold] = useState(initialData?.grid?.threshold || 40);

  // Freehand Polygon vertices
  const [drawnPoints, setDrawnPoints] = useState(() => {
    if (!initialData?.grid && initialData?.boundary?.geometry?.coordinates?.[0]) {
      // Exclude closing duplicated point
      const coords = initialData.boundary.geometry.coordinates[0];
      return coords.slice(0, coords.length - 1).map((c) => [c[1], c[0]]);
    }
    return [];
  });

  // Agricultural Attributes
  const [name, setName] = useState(initialData?.name || '');
  const [cropType, setCropType] = useState(initialData?.cropType || '');
  const [soilType, setSoilType] = useState(initialData?.soilType || '');
  const [irrigationMethod, setIrrigationMethod] = useState(initialData?.irrigationMethod || '');
  const [notes, setNotes] = useState(initialData?.notes || '');
  const [error, setError] = useState('');

  const cropKeys = ['wheat', 'barley', 'corn', 'tomato', 'olive', 'citrus', 'vegetables', 'alfalfa', 'other'];
  const soilKeys = ['clay', 'sandy', 'loam', 'silt', 'chalky', 'peat', 'other'];
  const irrigationKeys = ['drip', 'sprinkler', 'flood', 'furrow', 'pivot', 'manual', 'other'];

  // Generated Zones in Grid Mode
  const zones = useMemo(() => {
    if (mode !== 'grid' || !centerPin) return [];
    const w = parseFloat(widthMeters) || 10;
    const h = parseFloat(heightMeters) || 10;
    const r = parseInt(numRows, 10) || 1;
    const c = parseInt(numCols, 10) || 1;
    return generateZoneList(centerPin[0], centerPin[1], w, h, r, c);
  }, [mode, centerPin, widthMeters, heightMeters, numRows, numCols]);

  // Overall Field Bounds for Grid Mode
  const fieldBoundingBox = useMemo(() => {
    if (mode !== 'grid' || !centerPin) return null;
    const w = parseFloat(widthMeters) || 10;
    const h = parseFloat(heightMeters) || 10;
    return getFieldBounds(centerPin[0], centerPin[1], w, h);
  }, [mode, centerPin, widthMeters, heightMeters]);

  // Live Metrics calculations
  const totalAreaM2 = useMemo(() => {
    if (mode === 'grid') {
      return (parseFloat(widthMeters) || 0) * (parseFloat(heightMeters) || 0);
    }
    if (drawnPoints.length >= 3) {
      try {
        const closed = drawnPoints.map((p) => [p[1], p[0]]);
        closed.push([drawnPoints[0][1], drawnPoints[0][0]]);
        return turf.area(turf.polygon([closed]));
      } catch {
        return 0;
      }
    }
    return 0;
  }, [mode, widthMeters, heightMeters, drawnPoints]);

  const totalHectares = useMemo(() => {
    return (totalAreaM2 / 10000).toFixed(2);
  }, [totalAreaM2]);

  const zoneDimensions = useMemo(() => {
    const w = parseFloat(widthMeters) || 0;
    const h = parseFloat(heightMeters) || 0;
    const r = parseInt(numRows, 10) || 1;
    const c = parseInt(numCols, 10) || 1;
    return {
      w: (w / c).toFixed(1),
      h: (h / r).toFixed(1),
      area: ((w / c) * (h / r)).toFixed(1),
    };
  }, [widthMeters, heightMeters, numRows, numCols]);

  // Handle map click
  const handleMapClick = (latlng) => {
    if (mode === 'grid') {
      setCenterPin(latlng);
    } else {
      setDrawnPoints((prev) => [...prev, latlng]);
    }
  };

  // Search Morocco Nominatim
  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setSearchStatus(t('field.searching'));
    try {
      const results = await searchMoroccoLocation(searchQuery, i18n.language);
      setSearchResults(results);
      if (results.length === 0) {
        setSearchStatus(t('field.searchNoResults'));
      } else {
        setSearchStatus('');
        // Automatically select the first result
        const top = results[0];
        setCenterPin([top.lat, top.lng]);
        setMapZoom(17);
      }
    } catch (err) {
      console.error('Search error:', err);
      setSearchStatus(t('field.searchNoResults'));
    } finally {
      setIsSearching(false);
    }
  };

  // Geolocation trigger
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setError(t('errors.geolocationNotSupported') || 'GPS non supporté');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = [pos.coords.latitude, pos.coords.longitude];
        setCenterPin(coords);
        setMapZoom(18);
        setIsLocating(false);
      },
      (err) => {
        console.warn('Geolocation failed:', err);
        setIsLocating(false);
        setError(t('errors.geolocationFailed') || 'تعذر تحديد موقعك الحالي');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Handle Submit & Validation
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(t('errors.invalidInput'));
      return;
    }

    let boundaryGeoJSON = null;
    let computedArea = 0;
    let computedPerimeter = 0;
    let gridConfig = null;

    if (mode === 'grid') {
      if (!centerPin) {
        setError(t('field.emptyGeometry'));
        return;
      }
      const w = parseFloat(widthMeters);
      const h = parseFloat(heightMeters);
      const r = parseInt(numRows, 10);
      const c = parseInt(numCols, 10);

      if (w < 5 || h < 5 || r < 1 || c < 1) {
        setError(t('field.invalidBoundary'));
        return;
      }

      boundaryGeoJSON = generateGridGeoJSON(centerPin[0], centerPin[1], w, h);
      computedArea = w * h;
      computedPerimeter = 2 * (w + h);

      gridConfig = {
        lat: centerPin[0],
        lng: centerPin[1],
        width_m: w,
        height_m: h,
        n_rows: r,
        n_cols: c,
        threshold: parseInt(threshold, 10) || 40,
      };
    } else {
      // Polygon mode
      if (drawnPoints.length < 3) {
        setError(t('field.minPoints'));
        return;
      }

      const coordinates = drawnPoints.map((p) => [p[1], p[0]]);
      coordinates.push([drawnPoints[0][1], drawnPoints[0][0]]); // close loop

      const geojson = {
        type: 'Feature',
        geometry: {
          type: 'Polygon',
          coordinates: [coordinates],
        },
        properties: {},
      };

      try {
        const kinks = turf.kinks(geojson);
        if (kinks.features && kinks.features.length > 0) {
          setError(t('field.selfIntersecting'));
          return;
        }

        computedArea = turf.area(geojson);
        const line = turf.polygonToLine(geojson);
        computedPerimeter = turf.length(line, { units: 'meters' });
        boundaryGeoJSON = geojson;
      } catch (err) {
        console.error('Turf validation error:', err);
        setError(t('field.invalidBoundary'));
        return;
      }
    }

    setError('');
    onSave({
      id: initialData?.id || `FARM-${Date.now()}`,
      name: name.trim(),
      cropType: cropType || null,
      soilType: soilType || null,
      irrigationMethod: irrigationMethod || null,
      notes: notes.trim() || null,
      boundary: boundaryGeoJSON,
      areaSquareMeters: computedArea,
      perimeterMeters: computedPerimeter,
      grid: gridConfig,
      source: 'real',
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="field-modal-overlay" role="dialog" aria-modal="true">
      <div className="field-modal-container">
        {/* Modal Header */}
        <div className="field-modal-header">
          <div className="field-modal-header__title-group">
            <div className="field-modal-icon-badge">
              <Sparkles size={20} />
            </div>
            <div>
              <h2 className="field-modal-title">{t('field.defineFieldTitle')}</h2>
              <p className="field-modal-subtitle">
                {mode === 'grid' ? t('field.modeGrid') : t('field.modeDraw')}
              </p>
            </div>
          </div>

          <div className="field-modal-header__controls">
            {/* Mode Switcher */}
            <div className="field-mode-toggle" role="tablist">
              <button
                type="button"
                className={`field-mode-btn ${mode === 'grid' ? 'active' : ''}`}
                onClick={() => setMode('grid')}
                role="tab"
                aria-selected={mode === 'grid'}
              >
                <Grid size={16} />
                <span>{t('field.modeGrid')}</span>
              </button>
              <button
                type="button"
                className={`field-mode-btn ${mode === 'polygon' ? 'active' : ''}`}
                onClick={() => setMode('polygon')}
                role="tab"
                aria-selected={mode === 'polygon'}
              >
                <PenTool size={16} />
                <span>{t('field.modeDraw')}</span>
              </button>
            </div>

            {/* Close Button */}
            <button
              type="button"
              className="field-modal-close-btn"
              onClick={onCancel}
              aria-label={t('common.close')}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Modal Content Body */}
        <div className="field-modal-body">
          {/* Left Column: Interactive Leaflet Map Workshop */}
          <div className="field-map-workshop">
            {/* Map Top Action Bar: Search, GPS, Layers */}
            <div className="map-workshop-toolbar">
              <div className="map-search-bar">
                <Search size={16} className="search-icon" />
                <input
                  type="text"
                  className="search-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch(e)}
                  placeholder={t('field.searchMorocco')}
                />
                <button
                  type="button"
                  className="btn-search-go"
                  onClick={handleSearch}
                  disabled={isSearching}
                >
                  {isSearching ? t('field.searching') : t('common.search') || 'بحث'}
                </button>
              </div>

              <div className="map-workshop-quick-actions">
                <button
                  type="button"
                  className={`btn-action-pill ${isLocating ? 'loading' : ''}`}
                  onClick={handleLocateMe}
                  title={t('field.myLocation')}
                >
                  <Navigation size={15} />
                  <span>{isLocating ? t('field.locating') : t('field.myLocation')}</span>
                </button>

                {/* Satellite vs Street Toggle */}
                <div className="layer-segmented-control">
                  <button
                    type="button"
                    className={`layer-btn ${mapLayer === 'satellite' ? 'active' : ''}`}
                    onClick={() => setMapLayer('satellite')}
                  >
                    <Satellite size={14} style={{ display: 'inline', marginInlineEnd: 6, verticalAlign: 'middle' }} />
                    <span>{t('field.satellite')}</span>
                  </button>
                  <button
                    type="button"
                    className={`layer-btn ${mapLayer === 'street' ? 'active' : ''}`}
                    onClick={() => setMapLayer('street')}
                  >
                    <MapIcon size={14} style={{ display: 'inline', marginInlineEnd: 6, verticalAlign: 'middle' }} />
                    <span>{t('field.street')}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Search Suggestions Dropdown if available */}
            {searchResults.length > 0 && (
              <div className="search-suggestions-dropdown">
                {searchResults.map((res, i) => (
                  <button
                    key={i}
                    type="button"
                    className="suggestion-item"
                    onClick={() => {
                      setCenterPin([res.lat, res.lng]);
                      setMapZoom(17);
                      setSearchResults([]);
                    }}
                  >
                    <MapPin size={14} className="suggestion-icon" />
                    <span className="suggestion-text">{res.name}</span>
                  </button>
                ))}
              </div>
            )}

            {searchStatus && (
              <div className="search-status-banner">
                <Info size={14} />
                <span>{searchStatus}</span>
              </div>
            )}

            {/* Leaflet Map Canvas */}
            <div className="map-canvas-container">
              <MapContainer
                center={centerPin}
                zoom={mapZoom}
                scrollWheelZoom={true}
                className="saqya-workshop-map"
              >
                {/* Tile Layer: Esri World Imagery (Satellite) or OpenStreetMap (Street) */}
                {mapLayer === 'satellite' ? (
                  <TileLayer
                    url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                    attribution="Tiles &copy; Esri &mdash; World Imagery"
                    maxZoom={20}
                    maxNativeZoom={18}
                  />
                ) : (
                  <TileLayer
                    url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution="&copy; OpenStreetMap contributors"
                    maxZoom={20}
                    maxNativeZoom={19}
                  />
                )}

                <MapController center={centerPin} zoom={mapZoom} />
                <MapEventHandler mode={mode} onMapClick={handleMapClick} />

                {/* Grid Mode: Center Pin + Live Zones Rectangles */}
                {mode === 'grid' && centerPin && (
                  <>
                    <Marker
                      position={centerPin}
                      icon={centerPinIcon}
                      draggable={true}
                      eventHandlers={{
                        dragend(e) {
                          const latlng = e.target.getLatLng();
                          setCenterPin([latlng.lat, latlng.lng]);
                        },
                      }}
                    />

                    {/* Overall Field Bounding Rectangle */}
                    {fieldBoundingBox && (
                      <Rectangle
                        bounds={fieldBoundingBox}
                        pathOptions={{
                          color: '#244C39',
                          weight: 3,
                          fillOpacity: 0.1,
                          dashArray: '8 6',
                        }}
                      />
                    )}

                    {/* Individual Zones Rectangles with permanent labels */}
                    {zones.map((z) => (
                      <Rectangle
                        key={z.id}
                        bounds={z.bounds}
                        pathOptions={{
                          color: '#34D399',
                          weight: 1.5,
                          fillColor: '#10B981',
                          fillOpacity: 0.22,
                        }}
                      >
                        {zones.length <= 160 && (
                          <Tooltip
                            permanent
                            direction="center"
                            className="saqya-zone-grid-tooltip"
                          >
                            <span>{z.label}</span>
                          </Tooltip>
                        )}
                      </Rectangle>
                    ))}
                  </>
                )}

                {/* Freehand Mode: Drawn Points & Polygon */}
                {mode === 'polygon' && (
                  <>
                    {drawnPoints.length > 0 && (
                      <Polygon
                        positions={drawnPoints}
                        pathOptions={{
                          color: '#244C39',
                          weight: 3,
                          fillColor: '#6D9976',
                          fillOpacity: 0.3,
                          dashArray: '6 6',
                        }}
                      />
                    )}
                    {drawnPoints.map((pt, idx) => (
                      <CircleMarker
                        key={`pt-${idx}`}
                        center={pt}
                        radius={6}
                        pathOptions={{
                          color: '#244C39',
                          fillColor: '#FFFFFF',
                          fillOpacity: 1,
                          weight: 2,
                        }}
                      />
                    ))}
                  </>
                )}
              </MapContainer>

              {/* Floating Bottom Stats Pill */}
              <div className="map-floating-stats-pill">
                <div className="stat-pill-item">
                  <span className="stat-pill-label">GPS:</span>
                  <span className="stat-pill-val" dir="ltr">
                    {centerPin[0].toFixed(5)}, {centerPin[1].toFixed(5)}
                  </span>
                </div>
                <div className="stat-pill-divider" />
                <div className="stat-pill-item">
                  <span className="stat-pill-label">{t('dashboard.farmArea')}:</span>
                  <span className="stat-pill-val">
                    {Math.round(totalAreaM2).toLocaleString()} {t('common.sqm')} ({totalHectares} {t('common.hectare')})
                  </span>
                </div>
                {mode === 'grid' && (
                  <>
                    <div className="stat-pill-divider" />
                    <div className="stat-pill-item">
                      <span className="stat-pill-label">{t('field.totalZones')}:</span>
                      <span className="stat-pill-val">
                        {numRows * numCols} ({numRows} × {numCols})
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Hint badge */}
              <div className="map-hint-overlay">
                <HelpCircle size={14} />
                <span>
                  {mode === 'grid'
                    ? t('field.dragPinHint')
                    : t('field.drawInstructions')}
                </span>
                {mode === 'polygon' && drawnPoints.length > 0 && (
                  <button
                    type="button"
                    className="btn-undo-points"
                    onClick={() => setDrawnPoints([])}
                  >
                    {t('common.cancel')}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Agricultural Parameters Form */}
          <form className="field-form-panel" onSubmit={handleSubmit}>
            <div className="field-form-scrollable">
              {error && (
                <div className="field-error-banner" role="alert">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}

              {/* Field Identification */}
              <div className="form-section-title">
                <MapPin size={16} />
                <span>{t('field.fieldDetails')}</span>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="field-name-input">
                  {t('field.fieldName')} <span className="required">*</span>
                </label>
                <input
                  id="field-name-input"
                  type="text"
                  className="form-input"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder={t('field.fieldNamePlaceholder')}
                  required
                />
              </div>

              {/* Grid Mode Parameters */}
              {mode === 'grid' && (
                <div className="form-grid-box">
                  <div className="form-section-subtitle">
                    <Grid size={15} />
                    <span>{t('field.modeGrid')}</span>
                  </div>

                  <div className="form-row-2">
                    <div className="form-group">
                      <label className="form-label" htmlFor="field-width">
                        {t('field.widthMeters')}
                      </label>
                      <input
                        id="field-width"
                        type="number"
                        min="5"
                        max="5000"
                        className="form-input"
                        value={widthMeters}
                        onChange={(e) => setWidthMeters(Math.max(5, e.target.value))}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="field-height">
                        {t('field.heightMeters')}
                      </label>
                      <input
                        id="field-height"
                        type="number"
                        min="5"
                        max="5000"
                        className="form-input"
                        value={heightMeters}
                        onChange={(e) => setHeightMeters(Math.max(5, e.target.value))}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-row-2">
                    <div className="form-group">
                      <label className="form-label" htmlFor="field-rows">
                        {t('field.numRows')} (A-Z)
                      </label>
                      <input
                        id="field-rows"
                        type="number"
                        min="1"
                        max="26"
                        className="form-input"
                        value={numRows}
                        onChange={(e) => setNumRows(Math.min(26, Math.max(1, e.target.value)))}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="field-cols">
                        {t('field.numCols')} (1-26)
                      </label>
                      <input
                        id="field-cols"
                        type="number"
                        min="1"
                        max="26"
                        className="form-input"
                        value={numCols}
                        onChange={(e) => setNumCols(Math.min(26, Math.max(1, e.target.value)))}
                        required
                      />
                    </div>
                  </div>

                  {/* Summary of single parcel size */}
                  <div className="zone-preview-card">
                    <div className="zone-preview-header">
                      <span>{t('field.zoneSize')}:</span>
                      <strong>
                        {zoneDimensions.w}م × {zoneDimensions.h}م ({zoneDimensions.area} م²)
                      </strong>
                    </div>
                    <div className="zone-preview-total">
                      <span>{t('field.totalZones')}:</span>
                      <strong>{numRows * numCols} قطاع زراعي</strong>
                    </div>
                  </div>

                  {/* Critical Moisture Threshold */}
                  <div className="form-group">
                    <div className="slider-label-group">
                      <label className="form-label" htmlFor="threshold-slider">
                        {t('field.thresholdLabel')}
                      </label>
                      <span className="slider-current-badge">{threshold}%</span>
                    </div>
                    <input
                      id="threshold-slider"
                      type="range"
                      min="15"
                      max="75"
                      step="1"
                      className="form-range"
                      value={threshold}
                      onChange={(e) => setThreshold(e.target.value)}
                    />
                    <small className="form-hint">{t('field.thresholdHint')}</small>
                  </div>
                </div>
              )}

              {/* Crop & Agronomy Parameters */}
              <div className="form-section-title">
                <Sliders size={16} />
                <span>{t('common.category')}</span>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="crop-select">
                  {t('field.cropType')}
                </label>
                <select
                  id="crop-select"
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

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="soil-select">
                    {t('field.soilType')}
                  </label>
                  <select
                    id="soil-select"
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

              {/* Notes */}
              <div className="form-group">
                <label className="form-label" htmlFor="field-notes">
                  {t('field.notes')}
                </label>
                <textarea
                  id="field-notes"
                  className="form-textarea"
                  rows="2"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="ملاحظات حول التربة، المضخات، أو شبكة الري..."
                />
              </div>
            </div>

            {/* Form Footer Action Buttons */}
            <div className="field-form-footer">
              <button type="button" className="btn-secondary" onClick={onCancel}>
                {t('common.cancel')}
              </button>
              <button type="submit" className="btn-primary-confirm">
                <Check size={18} />
                <span>{t('field.confirmAndSave')}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}