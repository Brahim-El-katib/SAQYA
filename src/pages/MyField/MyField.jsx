// ==========================================================================
// SAQYA — Agricultural Field, Precision (X,Y,Z) Coordinates & AI Irrigation
// Multi-crop micro-parcels, exact geospatial localization & Hydro-Agronomic AI
// ==========================================================================

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import L from 'leaflet';
import {
  MapContainer,
  TileLayer,
  Polygon,
  Polyline,
  Marker,
  CircleMarker,
  Rectangle,
  LayerGroup,
  Tooltip,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import * as turf from '@turf/turf';
import {
  MapPin,
  Plus,
  Edit2,
  Trash2,
  Download,
  FileSpreadsheet,
  Printer,
  RotateCcw,
  Check,
  X,
  Compass,
  Sparkles,
  Undo2,
  PenTool,
  LayoutGrid,
  Target,
  Satellite,
  Map as MapIcon,
  Crosshair,
} from 'lucide-react';

import Metric3DIcon from '../../components/common/Metric3DIcon';

import { useFarm } from '../../contexts/FarmContext';
import { useNotifications } from '../../contexts/NotificationContext';
import { useRobot } from '../../contexts/RobotContext';
import ConfirmDialog from '../../components/feedback/ConfirmDialog';
import FieldDefinitionModal from '../../components/forms/FieldDefinitionModal';
import ParcelInspectorModal from '../../components/field/ParcelInspectorModal';
import SubParcelCropModal from '../../components/field/SubParcelCropModal';
import SubParcelDetailCard from '../../components/field/SubParcelDetailCard';
import AiIrrigationAdvisor from '../../components/field/AiIrrigationAdvisor';
import storageService from '../../services/storageService';
import {
  generateZoneList,
  findZoneByCoordinates,
  dLat,
  dLng,
  MOROCCO_DEFAULT_CENTER,
} from '../../services/fieldGeometryService';
import { getCropInfo, getCropName, getParcelDisplayName, getFarmDisplayName } from '../../data/cropsCatalogue';
import { fetchWeather } from '../../features/weather/services/weatherApi';
import {
  DEMO_CENTER,
  DEMO_FARM,
  DEMO_SUB_PARCELS,
  DEMO_MEASUREMENTS,
  DEMO_MISSION,
} from '../../data/demoField';
import {
  getMoistureColor,
  getMoistureLabel,
} from '../../features/weather/services/recommendationEngine';
import './MyField.css';

// Component to handle map clicks for manual boundary drawing
function DrawingClickHandler({ isDrawing, onPointAdded }) {
  useMapEvents({
    click(e) {
      if (isDrawing) {
        onPointAdded([e.latlng.lat, e.latlng.lng]);
      }
    },
  });
  return null;
}

// Component to handle map clicks for drawing sub-parcels (micro-plots)
function SubParcelDrawingClickHandler({ isDrawing, onPointAdded }) {
  useMapEvents({
    click(e) {
      if (isDrawing) {
        onPointAdded([e.latlng.lat, e.latlng.lng]);
      }
    },
  });
  return null;
}

// Center view updater with smooth flyTo
function MapCenterController({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.flyTo(center, zoom || 6, { duration: 1.2 });
    }
  }, [center, zoom, map]);
  return null;
}

// Helper: Checks if a point [lat, lng] is strictly inside the global farm boundary
function isPointInsideFarm(latlng, currentFarm) {
  if (!currentFarm) return true;
  const [lat, lng] = latlng;
  const pt = turf.point([lng, lat]);

  // Check GeoJSON polygon boundary
  if (currentFarm.boundary?.geometry?.coordinates?.[0]?.length >= 3) {
    try {
      const boundaryCoords = currentFarm.boundary.geometry.coordinates;
      const poly = turf.polygon(boundaryCoords);
      return turf.booleanPointInPolygon(pt, poly);
    } catch (err) {
      console.warn('Turf point-in-polygon check warning:', err);
    }
  }

  // Check parametric grid boundary
  if (currentFarm.grid?.lat && currentFarm.grid?.lng && currentFarm.grid?.width_m && currentFarm.grid?.height_m) {
    const halfH = (currentFarm.grid.height_m / 2) / 111320;
    const rad = (currentFarm.grid.lat * Math.PI) / 180;
    const halfW = (currentFarm.grid.width_m / 2) / (111320 * Math.cos(rad));
    const south = currentFarm.grid.lat - halfH;
    const north = currentFarm.grid.lat + halfH;
    const west = currentFarm.grid.lng - halfW;
    const east = currentFarm.grid.lng + halfW;
    // 2-meter click tolerance near field borders
    const marginLat = 2 / 111320;
    const marginLng = 2 / (111320 * Math.cos(rad));
    return (
      lat >= south - marginLat &&
      lat <= north + marginLat &&
      lng >= west - marginLng &&
      lng <= east + marginLng
    );
  }

  return true;
}

// Helper: Calculate sub-parcel geometry, area (m2), and relative coordinates (X, Y, Z)
function computeSubParcelGeometry(points, currentFarm) {
  if (!points || points.length < 3) return null;
  try {
    const coords = points.map((p) => [p[1], p[0]]);
    coords.push([points[0][1], points[0][0]]);
    const poly = turf.polygon([coords]);
    const area = turf.area(poly);
    const centroid = turf.centroid(poly);
    const centerLat = centroid.geometry.coordinates[1];
    const centerLng = centroid.geometry.coordinates[0];

    // Reference point: SW corner of farm boundary or grid center
    let refLng = centerLng;
    let refLat = centerLat;
    if (currentFarm?.boundary?.geometry?.coordinates?.[0]) {
      const bCoords = currentFarm.boundary.geometry.coordinates[0];
      refLng = Math.min(...bCoords.map((c) => c[0]));
      refLat = Math.min(...bCoords.map((c) => c[1]));
    } else if (currentFarm?.grid?.lng && currentFarm?.grid?.lat) {
      refLng = currentFarm.grid.lng - 0.000015;
      refLat = currentFarm.grid.lat - 0.000013;
    }

    const distXMeters = turf.distance(
      turf.point([refLng, refLat]),
      turf.point([centerLng, refLat]),
      { units: 'kilometers' }
    ) * 1000;

    const distYMeters = turf.distance(
      turf.point([refLng, refLat]),
      turf.point([refLng, centerLat]),
      { units: 'kilometers' }
    ) * 1000;

    const baseElevation = currentFarm?.baseElevationZ || currentFarm?.grid?.baseElevationZ || 125.4;
    const calcZ = Math.round((baseElevation + distYMeters * 0.05) * 10) / 10;

    return {
      polygon: points,
      center: [centerLat, centerLng],
      areaM2: Math.max(0.5, Math.round(area * 10) / 10),
      x: Math.round(distXMeters * 10) / 10,
      y: Math.round(distYMeters * 10) / 10,
      z: calcZ,
    };
  } catch (err) {
    console.error('Geometry calculation error:', err);
    return {
      polygon: points,
      center: points[0],
      areaM2: 1.5,
      x: 1.0,
      y: 1.0,
      z: 125.4,
    };
  }
}

// Leaflet DivIcon: Creates prominent custom crop sticker on top of the sub-parcel (clean, zero emojis)
function createCropStickerIcon(parcel, isSelected, lang = 'ar') {
  const crop = getCropInfo(parcel.cropId);
  const selectedClass = isSelected ? 'is-selected' : '';
  const areaDisplay = Math.round((parcel.areaM2 || parcel.areaSquareMeters || 1) * 10) / 10;
  const name = getParcelDisplayName(parcel, lang);
  const unit = lang === 'ar' ? 'م²' : 'm²';
  const html = `
    <div class="crop-map-sticker ${selectedClass}" style="--sticker-accent: ${crop.color};">
      <span class="crop-sticker-dot" style="background-color: ${crop.color};"></span>
      <div class="crop-sticker-info">
        <span class="crop-sticker-name">${name}</span>
        <span class="crop-sticker-area">${areaDisplay} ${unit}</span>
      </div>
    </div>
  `;
  return L.divIcon({
    className: 'saqya-crop-marker-wrapper',
    html,
    iconSize: [115, 34],
    iconAnchor: [57, 17],
  });
}

// Leaflet DivIcon: Glowing animated GPS beacon for user's real geolocation
function createUserGpsIcon() {
  const html = `
    <div class="user-gps-pulse-beacon">
      <div class="user-gps-pulse-wave"></div>
      <div class="user-gps-dot"></div>
    </div>
  `;
  return L.divIcon({
    className: 'user-gps-marker-wrapper',
    html,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });
}

// Leaflet DivIcon: Glowing animated pinpoint for located (X, Y, Z) coordinates
function createLocatedTargetIcon(pin) {
  const label = pin.zoneLabel ? `${pin.zoneLabel} • X:${pin.x}m Y:${pin.y}m` : `X:${pin.x}m Y:${pin.y}m`;
  const html = `
    <div class="saqya-located-beacon">
      <div class="beacon-pulse"></div>
      <div class="beacon-center">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"/>
          <circle cx="12" cy="12" r="6"/>
          <circle cx="12" cy="12" r="2"/>
        </svg>
      </div>
      <div class="beacon-badge">${label}</div>
    </div>
  `;
  return L.divIcon({
    className: 'saqya-located-marker-container',
    html,
    iconSize: [120, 60],
    iconAnchor: [60, 30],
  });
}

export default function MyField() {
  const { t, i18n } = useTranslation();
  const isAr = (i18n.language || 'ar').startsWith('ar');
  const isFr = (i18n.language || '').startsWith('fr');
  const isEn = (i18n.language || '').startsWith('en');
  const { farm, saveFarm, deleteFarm } = useFarm();
  const { showToast } = useNotifications();
  const robot = useRobot();

  const [measurements, setMeasurements] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawnPoints, setDrawnPoints] = useState([]);
  const [showFarmForm, setShowFarmForm] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [showConfirmReset, setShowConfirmReset] = useState(false);

  // Sub-Parcels State: 'none' | 'squares' | 'polygon'
  const [subParcelMode, setSubParcelMode] = useState('none');
  const [selectedGridZones, setSelectedGridZones] = useState([]);
  const [subParcelPoints, setSubParcelPoints] = useState([]);
  const [showCropModal, setShowCropModal] = useState(false);
  const [activeSubParcelDraft, setActiveSubParcelDraft] = useState(null);
  const [editingSubParcel, setEditingSubParcel] = useState(null);
  const [selectedSubParcel, setSelectedSubParcel] = useState(null);

  // Manual Coordinates (X, Y, Z) Locator State
  const [showCoordLocator, setShowCoordLocator] = useState(false);
  const [coordInputX, setCoordInputX] = useState('');
  const [coordInputY, setCoordInputY] = useState('');
  const [coordInputZ, setCoordInputZ] = useState('');
  const [coordSectorSelect, setCoordSectorSelect] = useState('');
  const [locatedPin, setLocatedPin] = useState(null);
  const [flyTarget, setFlyTarget] = useState(null);

  // Real GPS Geolocation State
  const [userGpsLocation, setUserGpsLocation] = useState(null);
  const [isLocating, setIsLocating] = useState(false);

  // Satellite vs Street Map layer state
  const [mainMapLayer, setMainMapLayer] = useState('satellite');

  // Active View Tab: 'map' | 'ai_advisor'
  const [activeTab, setActiveTab] = useState('map');

  // Weather Cache / Live Data for AI calculations
  const [weatherData, setWeatherData] = useState(null);
  const [inspectZone, setInspectZone] = useState(null);

  // Load measurements
  useEffect(() => {
    setMeasurements(storageService.getMeasurements());
  }, [robot.measurementsCount]);

  // Load weather for farm center
  useEffect(() => {
    const cached = storageService.getWeatherCache();
    if (cached) {
      setWeatherData(cached);
    }
    const lat = farm?.grid?.lat || DEMO_CENTER.lat;
    const lng = farm?.grid?.lng || DEMO_CENTER.lng;
    fetchWeather(lat, lng)
      .then((data) => {
        setWeatherData(data);
        storageService.saveWeatherCache(data);
      })
      .catch((err) => console.warn('Weather fetch warning:', err));
  }, [farm]);

  // Derived boundary coordinates for Leaflet
  const polygonPositions = useMemo(() => {
    if (isDrawing && drawnPoints.length > 0) {
      return drawnPoints;
    }
    if (farm?.boundary?.geometry?.coordinates?.[0]) {
      return farm.boundary.geometry.coordinates[0].map((c) => [c[1], c[0]]);
    }
    return [];
  }, [farm, isDrawing, drawnPoints]);

  // Derived active sub-parcels (Farmer's custom vegetable & fruit plots - completely empty by default)
  const activeSubParcels = useMemo(() => {
    if (farm?.subParcels && Array.isArray(farm.subParcels) && farm.subParcels.length > 0) {
      return farm.subParcels;
    }
    return [];
  }, [farm]);

  // Micro-parcels crops mapping
  const cropsMap = useMemo(() => {
    return farm?.cropsMap || {};
  }, [farm]);

  // Checks whether the user has a real saved farm with geometric dimensions
  const hasFarmGeometry = useMemo(() => {
    return Boolean(
      (farm?.grid?.lat && farm?.grid?.lng) ||
      (farm?.boundary?.geometry?.coordinates?.[0]?.length > 2) ||
      (farm?.subParcels && farm.subParcels.length > 0)
    );
  }, [farm]);

  // If farm has a parametric grid, generate the zone boxes with (X, Y, Z) & crops
  const zonesList = useMemo(() => {
    if (!farm?.grid?.lat || !farm?.grid?.lng) return [];
    return generateZoneList(
      farm.grid.lat,
      farm.grid.lng,
      farm.grid.width_m,
      farm.grid.height_m,
      farm.grid.n_rows,
      farm.grid.n_cols,
      farm.baseElevationZ || farm.grid.baseElevationZ || 125.4,
      cropsMap
    );
  }, [farm, cropsMap]);

  // Map center: Defaults to neutral Morocco overview, NEVER jumping automatically to CMC!
  const mapCenter = useMemo(() => {
    if (flyTarget) {
      return flyTarget;
    }
    if (userGpsLocation) {
      return [userGpsLocation.lat, userGpsLocation.lng];
    }
    if (locatedPin) {
      return [locatedPin.lat, locatedPin.lng];
    }
    if (selectedSubParcel?.center) {
      return selectedSubParcel.center;
    }
    if (inspectZone?.center) {
      return inspectZone.center;
    }
    if (farm?.grid?.lat && farm?.grid?.lng) {
      return [farm.grid.lat, farm.grid.lng];
    }
    if (polygonPositions.length > 0) {
      return polygonPositions[0];
    }
    return [MOROCCO_DEFAULT_CENTER.lat, MOROCCO_DEFAULT_CENTER.lng];
  }, [flyTarget, userGpsLocation, locatedPin, selectedSubParcel, inspectZone, farm, polygonPositions]);

  // Dynamic map zoom: wide overview (zoom 6) when no farm, high zoom (17-18) when farm/target exists
  const mapZoom = useMemo(() => {
    if (flyTarget) return 17;
    if (userGpsLocation) return 17;
    if (locatedPin || selectedSubParcel || inspectZone) return 18;
    if (hasFarmGeometry) return 18;
    return MOROCCO_DEFAULT_CENTER.zoom || 6;
  }, [flyTarget, userGpsLocation, locatedPin, selectedSubParcel, inspectZone, hasFarmGeometry]);

  // Real GPS Geolocation Handler
  const handleLocateUser = () => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      showToast(
        isAr ? 'المتصفح لا يدعم تحديد الموقع الجغرافي' : 'La géolocalisation n\'est pas supportée par votre navigateur',
        'error'
      );
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        const coords = { lat: latitude, lng: longitude, accuracy };
        setUserGpsLocation(coords);
        setFlyTarget([latitude, longitude]);
        setIsLocating(false);
        showToast(
          isAr
            ? 'تم تحديد موقعك الجغرافي بنجاح! يمكنك الآن رسم أو تحديد أرضك الفلاحية هنا'
            : isFr
            ? 'Position GPS localisée avec succès ! Vous pouvez délimiter votre terrain ici'
            : 'GPS location found! You can now define your field here',
          'success'
        );
      },
      (error) => {
        setIsLocating(false);
        console.warn('Geolocation error:', error);
        showToast(
          isAr
            ? 'تعذر الوصول إلى موقعك. يرجى تفعيل إذن الـ GPS في المتصفح'
            : isFr
            ? 'Impossible d\'accéder à votre position GPS. Veuillez activer la localisation'
            : 'Unable to access GPS location. Please allow browser location permissions',
          'warning'
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  // Handle adding point while drawing global field
  const handlePointAdded = useCallback((latlng) => {
    setDrawnPoints((prev) => [...prev, latlng]);
  }, []);

  // Cancel global drawing
  const handleCancelDrawing = () => {
    setIsDrawing(false);
    setDrawnPoints([]);
  };

  // Complete global drawing & validate with Turf.js
  const handleFinishDrawing = () => {
    if (drawnPoints.length < 3) {
      showToast(t('field.minPoints'), 'error');
      return;
    }

    const coordinates = drawnPoints.map((p) => [p[1], p[0]]); // [lng, lat]
    coordinates.push([drawnPoints[0][1], drawnPoints[0][0]]);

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
        showToast(t('field.selfIntersecting'), 'error');
        return;
      }

      setIsDrawing(false);
      setDrawnPoints([]);
      setShowFarmForm(true);
    } catch (err) {
      console.error('Turf validation error:', err);
      showToast(t('field.invalidBoundary'), 'error');
    }
  };

  // Sub-Parcels & Grid Squares Handlers
  const handleToggleGridZone = (label) => {
    setSelectedGridZones((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]
    );
  };

  const handleStartGridSquaresMode = () => {
    if (!farm) {
      showToast(
        isAr ? 'يرجى تحديد الأرض الكلية أولاً' : 'Veuillez définir le champ global d\'abord',
        'warning'
      );
      setShowFarmForm(true);
      return;
    }
    setIsDrawing(false);
    setDrawnPoints([]);
    setSubParcelMode('squares');
    setSelectedGridZones([]);
    setSubParcelPoints([]);
    setSelectedSubParcel(null);
    setInspectZone(null);
    showToast(
      isAr
        ? 'انقر على مربعات الحقل لتحديدها لحوضك الجديد'
        : 'Cliquez sur les carrés du champ pour composer la parcelle',
      'info'
    );
  };

  const handleStartPolygonMode = () => {
    if (!farm) {
      showToast(
        isAr ? 'يرجى تحديد الأرض الكلية أولاً' : 'Veuillez définir le champ global d\'abord',
        'warning'
      );
      setShowFarmForm(true);
      return;
    }
    setIsDrawing(false);
    setDrawnPoints([]);
    setSubParcelMode('polygon');
    setSelectedGridZones([]);
    setSubParcelPoints([]);
    setSelectedSubParcel(null);
    setInspectZone(null);
    showToast(
      isAr
        ? 'انقر داخل حدود الأرض لتحديد زوايا الحوض (3 نقاط على الأقل)'
        : 'Cliquez à l\'intérieur du champ pour tracer la parcelle (min 3 points)',
      'info'
    );
  };

  const handleCancelSubParcelCreation = () => {
    setSubParcelMode('none');
    setSelectedGridZones([]);
    setSubParcelPoints([]);
  };

  const handleUndoSubParcelPoint = () => {
    setSubParcelPoints((prev) => prev.slice(0, -1));
  };

  const handleSubParcelPointAdded = useCallback(
    (latlng) => {
      if (farm && !isPointInsideFarm(latlng, farm)) {
        showToast(
          isAr
            ? 'تنبيه: لا يمكن وضع نقطة خارج حدود الأرض الكلية!'
            : 'Point en dehors des limites du champ global !',
          'warning'
        );
        return;
      }
      setSubParcelPoints((prev) => [...prev, latlng]);
    },
    [farm, isAr, showToast]
  );

  const handleConfirmGridSelection = () => {
    if (selectedGridZones.length === 0) {
      showToast(
        isAr ? 'يرجى اختيار مربع واحد على الأقل' : 'Sélectionnez au moins un carré',
        'warning'
      );
      return;
    }

    const selectedZoneObjs = zonesList.filter((z) => selectedGridZones.includes(z.label));
    if (selectedZoneObjs.length === 0) return;

    // Calculate bounding box enclosing all selected zones
    const minLat = Math.min(...selectedZoneObjs.map((z) => z.bounds[0][0]));
    const maxLat = Math.max(...selectedZoneObjs.map((z) => z.bounds[1][0]));
    const minLng = Math.min(...selectedZoneObjs.map((z) => z.bounds[0][1]));
    const maxLng = Math.max(...selectedZoneObjs.map((z) => z.bounds[1][1]));

    const polygon = [
      [minLat, minLng],
      [minLat, maxLng],
      [maxLat, maxLng],
      [maxLat, minLng],
    ];

    const center = [(minLat + maxLat) / 2, (minLng + maxLng) / 2];
    const totalAreaM2 = selectedZoneObjs.reduce((acc, z) => acc + (z.areaM2 || 4), 0);
    const avgX = Math.round((selectedZoneObjs.reduce((acc, z) => acc + z.x, 0) / selectedZoneObjs.length) * 10) / 10;
    const avgY = Math.round((selectedZoneObjs.reduce((acc, z) => acc + z.y, 0) / selectedZoneObjs.length) * 10) / 10;
    const avgZ = Math.round((selectedZoneObjs.reduce((acc, z) => acc + z.z, 0) / selectedZoneObjs.length) * 10) / 10;

    const defaultName = isAr
      ? `حوض المربعات (${selectedGridZones.slice(0, 3).join('-')}${selectedGridZones.length > 3 ? '...' : ''})`
      : `Parcelle (${selectedGridZones.slice(0, 3).join('-')})`;

    setActiveSubParcelDraft({
      polygon,
      center,
      areaM2: Math.round(totalAreaM2 * 10) / 10,
      x: avgX,
      y: avgY,
      z: avgZ,
      name: defaultName,
      zoneLabels: selectedGridZones,
    });

    setEditingSubParcel(null);
    setSubParcelMode('none');
    setSelectedGridZones([]);
    setShowCropModal(true);
  };

  const handleFinishPolygonDrawing = () => {
    if (subParcelPoints.length < 3) {
      showToast(
        isAr ? 'يرجى تحديد 3 نقاط على الأقل لرسم الحوض' : 'Minimum 3 points pour tracer une parcelle',
        'error'
      );
      return;
    }

    if (farm) {
      const anyOutside = subParcelPoints.some((pt) => !isPointInsideFarm(pt, farm));
      if (anyOutside) {
        showToast(
          isAr
            ? 'نقاط الحوض تتجاوز حدود الأرض الكلية، يرجى إعادة ضبطها داخل الحقل'
            : 'Les points dépassent les limites du champ global',
          'error'
        );
        return;
      }
    }

    const geom = computeSubParcelGeometry(subParcelPoints, farm);
    setActiveSubParcelDraft(geom);
    setEditingSubParcel(null);
    setSubParcelMode('none');
    setSubParcelPoints([]);
    setShowCropModal(true);
  };

  // Manual Coordinates (X, Y, Z) Locator Handlers
  const handleSelectSectorInLocator = (zoneLabel) => {
    setCoordSectorSelect(zoneLabel);
    if (!zoneLabel) return;
    const matched = zonesList.find((z) => z.label === zoneLabel);
    if (matched) {
      setCoordInputX(String(matched.x));
      setCoordInputY(String(matched.y));
      setCoordInputZ(String(matched.z));
    }
  };

  const handleLocateCoordinates = () => {
    const xNum = parseFloat(coordInputX);
    const yNum = parseFloat(coordInputY);

    if (isNaN(xNum) || isNaN(yNum)) {
      showToast(
        isAr ? 'يرجى إدخال قيم X و Y صحيحة بالأمتار' : 'Veuillez saisir des coordonnées X et Y valides',
        'warning'
      );
      return;
    }

    let refLng = farm?.grid?.lng || DEMO_CENTER.lng;
    let refLat = farm?.grid?.lat || DEMO_CENTER.lat;
    if (farm?.boundary?.geometry?.coordinates?.[0]) {
      const bCoords = farm.boundary.geometry.coordinates[0];
      refLng = Math.min(...bCoords.map((c) => c[0]));
      refLat = Math.min(...bCoords.map((c) => c[1]));
    } else if (farm?.grid) {
      const halfH = (farm.grid.height_m / 2) / 111320;
      const rad = (refLat * Math.PI) / 180;
      const halfW = (farm.grid.width_m / 2) / (111320 * Math.cos(rad));
      refLat = refLat - halfH;
      refLng = refLng - halfW;
    }

    const targetLat = refLat + dLat(yNum);
    const targetLng = refLng + dLng(xNum, refLat);

    const matchedZone = findZoneByCoordinates(zonesList, xNum, yNum);
    const zNum = coordInputZ ? parseFloat(coordInputZ) : (matchedZone?.z || farm?.baseElevationZ || 125.4);

    const pin = {
      lat: targetLat,
      lng: targetLng,
      x: xNum,
      y: yNum,
      z: zNum,
      zoneLabel: matchedZone?.label || null,
    };

    setLocatedPin(pin);
    setFlyTarget([targetLat, targetLng]);

    showToast(
      isAr
        ? `تم تحديد الموقع: X:${xNum}m • Y:${yNum}m • Z:${zNum}m ${pin.zoneLabel ? `(القطاع ${pin.zoneLabel})` : ''}`
        : `Position localisée: X:${xNum}m, Y:${yNum}m`,
      'success'
    );
  };

  const handleClearLocatedPin = () => {
    setLocatedPin(null);
    setFlyTarget(null);
  };

  // Save new or edited sub-parcel
  const handleSaveSubParcel = (parcelData) => {
    const currentList = farm?.subParcels ? [...farm.subParcels] : [];
    const existsIdx = currentList.findIndex((p) => p.id === parcelData.id);

    let updatedList;
    if (existsIdx >= 0) {
      updatedList = [...currentList];
      updatedList[existsIdx] = { ...updatedList[existsIdx], ...parcelData };
    } else {
      updatedList = [...currentList, parcelData];
    }

    const updatedFarm = {
      ...(farm || {
        id: `farm_${Date.now()}`,
        name: isAr ? 'أرضي الفلاحية' : 'Mon Exploitation',
      }),
      subParcels: updatedList,
    };

    saveFarm(updatedFarm);
    setSelectedSubParcel(parcelData);
    setShowCropModal(false);
    setEditingSubParcel(null);
    setActiveSubParcelDraft(null);
    setSubParcelPoints([]);

    showToast(
      isAr
        ? `تم حفظ "${parcelData.name}" بنجاح`
        : `Parcelle "${parcelData.name}" enregistrée`,
      'success'
    );
  };

  // Delete sub-parcel
  const handleDeleteSubParcel = (parcelId) => {
    const currentList = farm?.subParcels ? [...farm.subParcels] : [];
    const updatedList = currentList.filter((p) => p.id !== parcelId);
    saveFarm({
      ...farm,
      subParcels: updatedList,
    });
    setSelectedSubParcel(null);
    showToast(
      isAr ? 'تم حذف الحوض الزراعي بنجاح' : 'Parcelle supprimée avec succès',
      'info'
    );
  };

  // Edit sub-parcel
  const handleEditSubParcel = (parcel) => {
    setEditingSubParcel(parcel);
    setActiveSubParcelDraft({
      areaM2: parcel.areaM2,
      x: parcel.x,
      y: parcel.y,
      z: parcel.z,
      polygon: parcel.polygon,
      center: parcel.center,
    });
    setShowCropModal(true);
  };

  // Save Farm Form submission
  const handleSaveFarm = (formData) => {
    saveFarm(formData);
    setShowFarmForm(false);
    showToast(t('field.farmSaved'), 'success');
  };

  // Update micro-crop for a specific grid zone
  const handleUpdateParcelCrop = (zoneLabel, newCropId) => {
    const updatedCropsMap = {
      ...(farm?.cropsMap || {}),
      [zoneLabel]: newCropId,
    };
    const updatedFarm = {
      ...farm,
      cropsMap: updatedCropsMap,
    };
    saveFarm(updatedFarm);

    if (inspectZone && inspectZone.label === zoneLabel) {
      setInspectZone((prev) => (prev ? { ...prev, cropId: newCropId } : null));
    }

    showToast(
      isAr
        ? `تم تحديث محصول القطاع ${zoneLabel} بنجاح`
        : `Culture mise à jour pour le secteur ${zoneLabel}`,
      'success'
    );
  };

  // Delete farm
  const handleDeleteConfirm = () => {
    deleteFarm();
    setMeasurements([]);
    setShowConfirmDelete(false);
    showToast(t('field.farmDeleted'), 'info');
  };

  // Reset demo data
  const handleResetDemoConfirm = () => {
    storageService.saveFarm(DEMO_FARM);
    storageService.saveMeasurements(DEMO_MEASUREMENTS);
    storageService.saveMissions([DEMO_MISSION]);
    setMeasurements(DEMO_MEASUREMENTS);
    saveFarm(DEMO_FARM);
    setShowConfirmReset(false);
    showToast(t('common.operationSuccess'), 'success');
  };

  // Export CSV
  const handleExportCSV = () => {
    if (!measurements || measurements.length === 0) {
      showToast(t('common.noData'), 'warning');
      return;
    }
    const headers = 'ID,Zone,Crop,X,Y,Z,Latitude,Longitude,MoisturePercent,Status,Timestamp\n';
    const rows = measurements
      .map(
        (m) =>
          `"${m.id}","${m.zone || ''}","${m.cropId || ''}",${m.position?.x ?? ''},${m.position?.y ?? ''},${m.position?.z ?? ''},${m.coordinates?.latitude ?? ''},${m.coordinates?.longitude ?? ''},${m.moisturePercent},"${m.moistureStatus}","${m.timestamp}"`
      )
      .join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `saqya-measurements-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(t('common.operationSuccess'), 'success');
  };

  // Export GeoJSON
  const handleExportGeoJSON = () => {
    if (!farm || !farm.boundary) {
      showToast(t('common.noData'), 'warning');
      return;
    }
    const data = JSON.stringify(farm.boundary, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${farm.name || 'saqya-field'}.geojson`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(t('common.operationSuccess'), 'success');
  };

  // Print Report
  const handlePrint = () => {
    window.print();
  };

  // Moisture stats
  const moistureCounts = useMemo(() => {
    const counts = { sufficient: 0, moderate: 0, low: 0, excess: 0 };
    measurements.forEach((m) => {
      if (counts[m.moistureStatus] !== undefined) {
        counts[m.moistureStatus]++;
      }
    });
    return counts;
  }, [measurements]);

  return (
    <div className="my-field">
      {/* Header */}
      <div className="my-field-header">
        <div>
          <h1 className="my-field-header__title">{t('field.title')}</h1>
          {farm?.name && (
            <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
              {getFarmDisplayName(farm, i18n.language)} {farm.grid && `• (${farm.grid.width_m}m × ${farm.grid.height_m}m) • Z: ${farm.baseElevationZ || 125.4}m`}
            </span>
          )}
        </div>

        <div className="my-field-header__actions">
          {/* Main View Tabs Switcher */}
          <div className="field-view-mode-tabs">
            <button
              type="button"
              className={`btn-mode-tab ${activeTab === 'map' ? 'active' : ''}`}
              onClick={() => setActiveTab('map')}
            >
              <Compass size={16} />
              <span>{isAr ? 'خريطة الأحواض (X,Y,Z)' : 'Carte & Coordonnées'}</span>
            </button>
            <button
              type="button"
              className={`btn-mode-tab btn-mode-tab--ai ${activeTab === 'ai_advisor' ? 'active' : ''}`}
              onClick={() => setActiveTab('ai_advisor')}
            >
              <Metric3DIcon type="robot" size={20} />
              <span>{isAr ? 'مستشار الذكاء الاصطناعي' : isFr ? 'Conseiller IA' : 'AI Advisor'}</span>
            </button>
          </div>

          <button
            className="btn-tool btn-tool--active"
            onClick={() => setShowFarmForm(true)}
            aria-label={farm ? t('field.editField') : t('field.addField')}
          >
            {farm ? <Edit2 size={16} /> : <Plus size={16} />}
            <span>{farm ? t('field.editField') : t('field.addField')}</span>
          </button>

          {farm && (
            <button
              className="btn-tool btn-tool--danger"
              onClick={() => setShowConfirmDelete(true)}
              aria-label={t('field.deleteField')}
            >
              <Trash2 size={16} />
              <span>{t('common.delete')}</span>
            </button>
          )}

          <button
            className="btn-tool"
            onClick={() => setShowConfirmReset(true)}
            aria-label={t('field.resetDemo')}
          >
            <RotateCcw size={16} />
            <span>{t('field.resetDemo')}</span>
          </button>
        </div>
      </div>

      {/* Main View: Map OR AI Advisor Tab */}
      {activeTab === 'map' ? (
        <div className="field-layout-grid">
          {/* Map Card */}
          <div className="field-map-card">
            <div className="field-map-toolbar">
              <div className="field-map-instructions">
                {subParcelMode === 'squares' ? (
                  <span className="drawing-status-badge">
                    <LayoutGrid size={14} />
                    {isAr
                      ? `وضع التحديد بالمربعات: انقر على المربعات لتحديد الحوض (${selectedGridZones.length} محددة)`
                      : `Mode sélection par carrés (${selectedGridZones.length} sélectionnés)`}
                  </span>
                ) : subParcelMode === 'polygon' ? (
                  <span className="drawing-status-badge">
                    <PenTool size={14} />
                    {isAr
                      ? `وضع الرسم الحر داخل الحدود: حدد الزوايا (${subParcelPoints.length} نقاط)`
                      : `Mode dessin libre dans les limites (${subParcelPoints.length} points)`}
                  </span>
                ) : isDrawing ? (
                  `${t('field.drawInstructions')} (${drawnPoints.length} ${t('common.points') || 'points'})`
                ) : farm ? (
                  isAr
                    ? 'الأرض الكلية والأحواض — انقر على أي حوض أو حدد بالمربعات / الإحداثيات (X,Y,Z)'
                    : 'Champ global & micro-parcelles — Sélectionnez par carrés ou coordonnées'
                ) : (
                  t('field.drawBoundary')
                )}
              </div>

              <div className="field-map-tools">
                {/* Satellite vs Street Toggle */}
                <div className="main-layer-toggle">
                  <button
                    type="button"
                    className={`btn-layer-tab ${mainMapLayer === 'satellite' ? 'active' : ''}`}
                    onClick={() => setMainMapLayer('satellite')}
                  >
                    <Satellite size={14} />
                    <span>{t('field.satellite')}</span>
                  </button>
                  <button
                    type="button"
                    className={`btn-layer-tab ${mainMapLayer === 'street' ? 'active' : ''}`}
                    onClick={() => setMainMapLayer('street')}
                  >
                    <MapIcon size={14} />
                    <span>{t('field.street')}</span>
                  </button>
                </div>

                {/* Sub-Parcel Creation Modes */}
                {subParcelMode === 'squares' ? (
                  <div className="drawing-actions-group">
                    <button
                      type="button"
                      className="btn-tool btn-tool--active"
                      onClick={handleConfirmGridSelection}
                      disabled={selectedGridZones.length === 0}
                    >
                      <Check size={15} />
                      <span>{isAr ? `تأكيد المربعات (${selectedGridZones.length})` : `Valider (${selectedGridZones.length})`}</span>
                    </button>
                    {selectedGridZones.length > 0 && (
                      <button
                        type="button"
                        className="btn-tool"
                        onClick={() => setSelectedGridZones([])}
                      >
                        <RotateCcw size={14} />
                        <span>{isAr ? 'مسح التحديد' : 'Désélectionner'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn-tool btn-tool--danger"
                      onClick={handleCancelSubParcelCreation}
                    >
                      <X size={15} />
                      <span>{t('common.cancel')}</span>
                    </button>
                  </div>
                ) : subParcelMode === 'polygon' ? (
                  <div className="drawing-actions-group">
                    <button
                      type="button"
                      className="btn-tool btn-tool--active"
                      onClick={handleFinishPolygonDrawing}
                      disabled={subParcelPoints.length < 3}
                    >
                      <Check size={15} />
                      <span>{isAr ? 'حفظ واختيار المحصول' : 'Valider & Culture'}</span>
                    </button>
                    {subParcelPoints.length > 0 && (
                      <button
                        type="button"
                        className="btn-tool"
                        onClick={handleUndoSubParcelPoint}
                        title={isAr ? 'تراجع عن آخر نقطة' : 'Annuler dernier point'}
                      >
                        <Undo2 size={15} />
                        <span>{isAr ? 'تراجع' : 'Retour'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn-tool btn-tool--danger"
                      onClick={handleCancelSubParcelCreation}
                    >
                      <X size={15} />
                      <span>{t('common.cancel')}</span>
                    </button>
                  </div>
                ) : isDrawing ? (
                  <>
                    <button
                      className="btn-tool btn-tool--active"
                      onClick={handleFinishDrawing}
                      disabled={drawnPoints.length < 3}
                    >
                      <Check size={16} />
                      <span>{t('common.confirm')}</span>
                    </button>
                    <button className="btn-tool btn-tool--danger" onClick={handleCancelDrawing}>
                      <X size={16} />
                      <span>{t('common.cancel')}</span>
                    </button>
                  </>
                ) : (
                  <div className="field-actions-buttons">
                    {/* Real User GPS Geolocation Button */}
                    <button
                      type="button"
                      className={`btn-tool btn-tool-geolocation ${userGpsLocation ? 'is-active-gps' : ''}`}
                      onClick={handleLocateUser}
                      disabled={isLocating}
                      title={isAr ? 'تحديد موقعي الجغرافي بالـ GPS' : 'Localiser ma position GPS'}
                    >
                      <Crosshair size={15} className={isLocating ? 'spin-anim' : ''} />
                      <span>
                        {isLocating
                          ? (isAr ? 'جارٍ التحديد...' : 'Localisation...')
                          : (isAr ? 'تحديد موقعي' : isFr ? 'Ma position' : 'My Location')}
                      </span>
                    </button>

                    {/* Manual Coordinates Locator Toggle */}
                    <button
                      type="button"
                      className={`btn-tool btn-tool-locator ${showCoordLocator ? 'is-active-tool' : ''}`}
                      onClick={() => setShowCoordLocator((prev) => !prev)}
                      title={isAr ? 'تحديد الموقع بإحداثيات X, Y, Z' : 'Localiser par coordonnées X, Y, Z'}
                    >
                      <Compass size={15} />
                      <span>{isAr ? 'محدد (X,Y,Z)' : 'Coordonnées (X,Y,Z)'}</span>
                    </button>

                    {/* Option A: Grid Squares Selection */}
                    <button
                      type="button"
                      className="btn-tool btn-draw-subparcel"
                      onClick={handleStartGridSquaresMode}
                      title={isAr ? 'تحديد حوض باختيار مربعات الأرض' : 'Créer une parcelle en sélectionnant des carrés'}
                    >
                      <LayoutGrid size={15} />
                      <span>{isAr ? 'تحديد بالمربعات' : 'Par carrés'}</span>
                    </button>

                    {/* Option B: Freehand Polygon Drawing */}
                    <button
                      type="button"
                      className="btn-tool btn-draw-freehand"
                      onClick={handleStartPolygonMode}
                      title={isAr ? 'رسم حوض حر بالنقاط داخل حدود الأرض' : 'Tracé libre'}
                    >
                      <PenTool size={14} />
                      <span>{isAr ? 'رسم حر بالنقاط' : 'Tracé libre'}</span>
                    </button>

                    <button
                      type="button"
                      className="btn-tool"
                      onClick={() => setShowFarmForm(true)}
                    >
                      <Edit2 size={14} />
                      <span>{isAr ? 'الأرض الكلية' : 'Champ global'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="main-map-container">
              <MapContainer
                center={mapCenter}
                zoom={mapZoom}
                scrollWheelZoom={true}
                style={{ height: '100%', width: '100%' }}
              >
                {mainMapLayer === 'satellite' ? (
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

                <MapCenterController center={mapCenter} zoom={mapZoom} />
                <DrawingClickHandler isDrawing={isDrawing} onPointAdded={handlePointAdded} />
                <SubParcelDrawingClickHandler
                  isDrawing={subParcelMode === 'polygon'}
                  onPointAdded={handleSubParcelPointAdded}
                />

                {/* Saved Global Farm Boundary Polygon */}
                {polygonPositions.length > 2 && (
                  <Polygon
                    positions={polygonPositions}
                    pathOptions={{
                      color: '#244C39',
                      weight: 3,
                      fillColor: '#6D9976',
                      fillOpacity: isDrawing ? 0.35 : 0.08,
                      dashArray: isDrawing ? '6 6' : undefined,
                    }}
                  />
                )}

                {/* Parametric Grid Squares Overlay (Interactive in 'squares' mode or faint layout) */}
                {zonesList.length > 0 && !isDrawing && (
                  zonesList.map((zone) => {
                    const isSelected = selectedGridZones.includes(zone.label);
                    const isSquaresMode = subParcelMode === 'squares';

                    return (
                      <Rectangle
                        key={`grid-square-${zone.id}`}
                        bounds={zone.bounds}
                        pathOptions={{
                          color: isSelected
                            ? '#10B981'
                            : isSquaresMode
                            ? '#34D399'
                            : 'rgba(255, 255, 255, 0.28)',
                          weight: isSelected ? 3.5 : isSquaresMode ? 2 : 0.8,
                          dashArray: isSelected ? undefined : isSquaresMode ? '4 4' : '2 4',
                          fillColor: isSelected
                            ? '#10B981'
                            : isSquaresMode
                            ? '#059669'
                            : 'transparent',
                          fillOpacity: isSelected ? 0.5 : isSquaresMode ? 0.14 : 0.02,
                        }}
                        eventHandlers={{
                          click: (e) => {
                            if (isSquaresMode) {
                              L.DomEvent.stopPropagation(e);
                              handleToggleGridZone(zone.label);
                            }
                          },
                        }}
                      >
                        {(isSquaresMode || isSelected) && (
                          <Tooltip permanent direction="center" className="saqya-zone-grid-tooltip">
                            <span>{isSelected ? `✓ ${zone.label}` : zone.label}</span>
                          </Tooltip>
                        )}
                      </Rectangle>
                    );
                  })
                )}

                {/* Sub-Parcels Polygons & Visual Crop Stickers */}
                {!isDrawing &&
                  activeSubParcels.map((parcel) => {
                    const crop = getCropInfo(parcel.cropId);
                    const isSelected = selectedSubParcel?.id === parcel.id;

                    return (
                      <LayerGroup key={parcel.id}>
                        <Polygon
                          positions={parcel.polygon}
                          pathOptions={{
                            color: isSelected ? '#F59E0B' : crop.color,
                            weight: isSelected ? 3.5 : 2.5,
                            fillColor: crop.color,
                            fillOpacity: isSelected ? 0.45 : 0.28,
                          }}
                          eventHandlers={{
                            click: (e) => {
                              L.DomEvent.stopPropagation(e);
                              setSelectedSubParcel(parcel);
                              setInspectZone(null);
                            },
                          }}
                        >
                          <Tooltip direction="top" offset={[0, -10]}>
                            <div style={{ textAlign: 'start' }}>
                              <strong>{getParcelDisplayName(parcel, i18n.language)}</strong>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                                <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: crop.color, display: 'inline-block' }} />
                                <span>{getCropName(crop, i18n.language)} • {Math.round(parcel.areaM2 * 10) / 10} {isAr ? 'م²' : 'm²'}</span>
                              </div>
                              <small style={{ color: '#047857' }}>
                                X: {parcel.x}m • Y: {parcel.y}m • Z: {parcel.z}m
                              </small>
                            </div>
                          </Tooltip>
                        </Polygon>

                        {/* Prominent Visual Crop Sticker Overlay */}
                        <Marker
                          position={parcel.center}
                          icon={createCropStickerIcon(parcel, isSelected, i18n.language)}
                          eventHandlers={{
                            click: (e) => {
                              L.DomEvent.stopPropagation(e);
                              setSelectedSubParcel(parcel);
                              setInspectZone(null);
                            },
                          }}
                        />
                      </LayerGroup>
                    );
                  })}

                {/* Drawing Sub-Parcel Live Vertices & Polyline (Freehand mode) */}
                {subParcelMode === 'polygon' && (
                  <>
                    {subParcelPoints.map((p, i) => (
                      <CircleMarker
                        key={`subdraw-${i}`}
                        center={p}
                        radius={6}
                        pathOptions={{
                          color: '#059669',
                          weight: 2,
                          fillColor: '#FFFFFF',
                          fillOpacity: 1,
                        }}
                      />
                    ))}

                    {subParcelPoints.length >= 2 && (
                      <Polyline
                        positions={subParcelPoints}
                        pathOptions={{
                          color: '#10B981',
                          weight: 2.5,
                          dashArray: '6 6',
                        }}
                      />
                    )}

                    {subParcelPoints.length >= 3 && (
                      <Polygon
                        positions={subParcelPoints}
                        pathOptions={{
                          color: '#10B981',
                          weight: 2,
                          fillColor: '#34D399',
                          fillOpacity: 0.25,
                        }}
                      />
                    )}
                  </>
                )}

                {/* Drawing Global Boundary Vertices */}
                {isDrawing &&
                  drawnPoints.map((p, i) => (
                    <CircleMarker
                      key={`draw-${i}`}
                      center={p}
                      radius={5}
                      pathOptions={{ color: '#244C39', fillColor: '#FFFFFF', fillOpacity: 1 }}
                    />
                  ))}

                {/* Real User GPS Geolocation Beacon */}
                {userGpsLocation && (
                  <Marker
                    position={[userGpsLocation.lat, userGpsLocation.lng]}
                    icon={createUserGpsIcon()}
                  >
                    <Tooltip direction="top" offset={[0, -10]}>
                      <div style={{ textAlign: 'center', padding: '2px 4px' }}>
                        <strong style={{ color: '#047857' }}>
                          {isAr ? 'موقعك الجغرافي الحالي (GPS)' : 'Votre position GPS'}
                        </strong>
                        <div style={{ fontSize: '11px', marginTop: '2px', color: '#1e293b' }}>
                          {userGpsLocation.lat.toFixed(5)}, {userGpsLocation.lng.toFixed(5)}
                        </div>
                        <small style={{ color: '#059669', fontWeight: 600 }}>
                          {isAr ? 'يمكنك الآن رسم أو تحديد أرضك الفلاحية هنا' : 'Vous pouvez délimiter votre terrain ici'}
                        </small>
                      </div>
                    </Tooltip>
                  </Marker>
                )}

                {/* Interactive Located Target Pin */}
                {locatedPin && (
                  <Marker
                    position={[locatedPin.lat, locatedPin.lng]}
                    icon={createLocatedTargetIcon(locatedPin)}
                    eventHandlers={{
                      click: () => {
                        const matched = activeSubParcels.find((p) =>
                          Math.hypot(p.x - locatedPin.x, p.y - locatedPin.y) < 5
                        );
                        if (matched) setSelectedSubParcel(matched);
                      },
                    }}
                  />
                )}

                {/* Measurement Points */}
                {!isDrawing &&
                  subParcelMode === 'none' &&
                  measurements.map((m) => (
                    <CircleMarker
                      key={m.id}
                      center={[m.coordinates.latitude, m.coordinates.longitude]}
                      radius={6}
                      pathOptions={{
                        color: '#FFFFFF',
                        weight: 2,
                        fillColor: getMoistureColor(m.moistureStatus),
                        fillOpacity: 0.95,
                      }}
                      eventHandlers={{
                        click: () => {
                          const matched = activeSubParcels.find((p) => p.cropId === m.cropId);
                          if (matched) {
                            setSelectedSubParcel(matched);
                          }
                        },
                      }}
                    >
                      <Tooltip direction="top" offset={[0, -5]}>
                        <div>
                          <strong>{m.id}</strong>
                          <div>
                            {m.cropIcon} {m.cropNameAr || m.zone}: {m.moisturePercent}% (
                            {getMoistureLabel(m.moistureStatus, t)})
                          </div>
                          <small>X:{m.position?.x}m, Y:{m.position?.y}m, Z:{m.position?.z}m</small>
                        </div>
                      </Tooltip>
                    </CircleMarker>
                  ))}
              </MapContainer>

              {/* Floating Coordinates (X, Y, Z) Precision Locator Panel */}
              {showCoordLocator && (
                <div className="coord-locator-floating-panel">
                  <div className="coord-locator-header">
                    <div className="coord-locator-title">
                      <Compass size={15} style={{ color: '#10B981' }} />
                      <span>{isAr ? 'محدد الموقع بالإحداثيات (X, Y, Z)' : 'Localisateur (X, Y, Z)'}</span>
                    </div>
                    <button
                      type="button"
                      className="btn-close-locator"
                      onClick={() => setShowCoordLocator(false)}
                      aria-label="Close"
                    >
                      <X size={14} />
                    </button>
                  </div>

                  <div className="coord-locator-inputs-grid">
                    <div className="coord-input-item">
                      <label>X <small>({isAr ? 'متر أفقي' : 'mètres E'})</small></label>
                      <input
                        type="number"
                        step="0.5"
                        placeholder="مثال: 12.0"
                        value={coordInputX}
                        onChange={(e) => setCoordInputX(e.target.value)}
                      />
                    </div>

                    <div className="coord-input-item">
                      <label>Y <small>({isAr ? 'متر عمودي' : 'mètres N'})</small></label>
                      <input
                        type="number"
                        step="0.5"
                        placeholder="مثال: 8.5"
                        value={coordInputY}
                        onChange={(e) => setCoordInputY(e.target.value)}
                      />
                    </div>

                    <div className="coord-input-item">
                      <label>Z <small>({isAr ? 'الارتفاع م' : 'Altitude'})</small></label>
                      <input
                        type="number"
                        step="0.1"
                        placeholder={String(farm?.baseElevationZ || 125.4)}
                        value={coordInputZ}
                        onChange={(e) => setCoordInputZ(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="coord-locator-sector-quick">
                    <label>{isAr ? 'أو اختر قطاع الحقل:' : 'Ou choisir un secteur :'}</label>
                    <select
                      value={coordSectorSelect}
                      onChange={(e) => handleSelectSectorInLocator(e.target.value)}
                    >
                      <option value="">{isAr ? '-- قائمة القطاعات (A1, A2...) --' : '-- Choisir secteur --'}</option>
                      {zonesList.map((z) => (
                        <option key={z.id} value={z.label}>
                          {z.label} (X:{z.x}m, Y:{z.y}m, Z:{z.z}m)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="coord-locator-actions">
                    <button
                      type="button"
                      className="btn-locate-confirm"
                      onClick={handleLocateCoordinates}
                    >
                      <Target size={14} />
                      <span>{isAr ? 'تحديد الموقع والانتقال' : 'Localiser & Naviguer'}</span>
                    </button>
                    {locatedPin && (
                      <button
                        type="button"
                        className="btn-locate-reset"
                        onClick={handleClearLocatedPin}
                      >
                        {isAr ? 'مسح المؤشر' : 'Effacer'}
                      </button>
                    )}
                  </div>

                  {locatedPin && (
                    <div className="coord-located-info-strip">
                      <span className="coord-located-badge">
                        <MapPin size={12} style={{ display: 'inline', marginInlineEnd: 4, verticalAlign: 'middle' }} />
                        {locatedPin.zoneLabel
                          ? (isAr ? `قطاع ${locatedPin.zoneLabel}` : `Secteur ${locatedPin.zoneLabel}`)
                          : (isAr ? 'إحداثيات مخصصة' : 'Coordonnées')}
                      </span>
                      <span className="coord-located-coords">
                        X: {locatedPin.x}m • Y: {locatedPin.y}m • Z: {locatedPin.z}m
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Floating Sub-Parcel Detail Card */}
              {selectedSubParcel && (
                <SubParcelDetailCard
                  parcel={selectedSubParcel}
                  farm={farm}
                  weather={weatherData?.daily?.[0] || {}}
                  currentMoisture={selectedSubParcel.moisturePercent ?? 38}
                  onClose={() => setSelectedSubParcel(null)}
                  onEdit={() => handleEditSubParcel(selectedSubParcel)}
                  onDelete={() => handleDeleteSubParcel(selectedSubParcel.id)}
                />
              )}

              {/* Clean Live Coordinates Pill */}
              {selectedSubParcel && (
                <div className="map-live-coord-pill">
                  <Compass size={14} />
                  <span>
                    <strong>{getParcelDisplayName(selectedSubParcel, i18n.language)}</strong> • X:{selectedSubParcel.x}m Y:{selectedSubParcel.y}m Z:{selectedSubParcel.z}m
                  </span>
                </div>
              )}

              {/* Map Crops Legend */}
              <div className="map-legend-overlay">
                <strong style={{ marginBottom: 4 }}>
                  {isAr ? 'الأحواض والمحاصيل' : (i18n.language === 'en' ? 'Parcels & Crops' : 'Parcelles & Cultures')}
                </strong>
                {activeSubParcels.length > 0 ? (
                  <div className="map-legend-crops-row">
                    {activeSubParcels.slice(0, 4).map((p) => {
                      const crop = getCropInfo(p.cropId);
                      return (
                        <div key={p.id} className="map-legend-item">
                          <span className="legend-color-box" style={{ background: crop.color }} />
                          <span>{getParcelDisplayName(p, i18n.language)}</span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div style={{ fontSize: 10, color: 'var(--color-text-secondary)', padding: '2px 0' }}>
                    {isAr ? 'لم تتم إضافة أحواض بعد' : (i18n.language === 'en' ? 'No parcels defined yet' : 'Aucune parcelle')}
                  </div>
                )}
                {activeSubParcels.length > 0 && (
                  <>
                    <div className="map-legend-divider" />
                    <span style={{ fontSize: 10, color: 'var(--color-text-secondary)' }}>
                      {isAr ? 'انقر على أي حوض لتفاصيل X,Y,Z والري' : (i18n.language === 'en' ? 'Click any parcel for X,Y,Z and irrigation' : 'Cliquer sur une parcelle pour voir X,Y,Z')}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
          {/* Sidebar: Field Details & Crop Allocation */}
          <div className="field-details-card">
            <div className="field-details-header">
              <h2 className="field-details-title">{t('field.fieldDetails')}</h2>
            </div>

            <div className="field-details-body">
              {farm ? (
                <>
                  <div className="detail-row">
                    <span className="detail-label">{t('field.fieldName')}</span>
                    <span className="detail-value">{getFarmDisplayName(farm, i18n.language)}</span>
                  </div>

                  <div className="detail-row">
                    <span className="detail-label">{t('common.area')}</span>
                    <span className="detail-value">
                      {farm.areaSquareMeters >= 10000
                        ? `${(farm.areaSquareMeters / 10000).toFixed(2)} ${t('common.hectare')}`
                        : `${Math.round(farm.areaSquareMeters)} ${t('common.sqm')}`}
                    </span>
                  </div>

                  <div className="detail-row">
                    <span className="detail-label">
                      {isAr ? 'الارتفاع الطبوغرافي Z' : (i18n.language === 'en' ? 'Elevation Z' : 'Altitude Z')}
                    </span>
                    <strong className="detail-value" style={{ color: 'var(--color-primary)' }}>
                      {farm.baseElevationZ || 125.4} {t('common.meters')} {isAr ? 'عن سطح البحر' : (i18n.language === 'en' ? 'above sea level' : 'au-dessus du niveau de la mer')}
                    </strong>
                  </div>

                  {farm.grid && (
                    <div className="detail-row">
                      <span className="detail-label">{t('field.totalZones')}</span>
                      <span className="detail-value">
                        {farm.grid.n_rows * farm.grid.n_cols} {isAr ? 'حوض' : (i18n.language === 'en' ? 'plots' : 'parcelles')} ({farm.grid.n_rows} × {farm.grid.n_cols})
                      </span>
                    </div>
                  )}

                  {/* Micro-crops allocation list */}
                  <div className="parcels-crop-summary-box">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span className="detail-label" style={{ fontWeight: 'bold' }}>
                        {isAr ? 'الأحواض والمحاصيل المزروعة' : (i18n.language === 'en' ? 'Parcels & Crops' : 'Parcelles & Cultures')} ({activeSubParcels.length})
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <button
                          type="button"
                          className="btn-add-subparcel-mini"
                          onClick={handleStartGridSquaresMode}
                          title={isAr ? 'تحديد بالمربعات' : (i18n.language === 'en' ? 'Select with grid squares' : 'Par carrés')}
                        >
                          <LayoutGrid size={11} />
                          <span>{isAr ? 'بالمربعات' : (i18n.language === 'en' ? 'Grid' : 'Carrés')}</span>
                        </button>
                        <button
                          type="button"
                          className="btn-add-subparcel-mini"
                          onClick={handleStartPolygonMode}
                          title={isAr ? 'رسم حر بالنقاط' : (i18n.language === 'en' ? 'Freehand polygon' : 'Tracé libre')}
                        >
                          <PenTool size={11} />
                          <span>{isAr ? 'رسم حر' : (i18n.language === 'en' ? 'Draw' : 'Tracé')}</span>
                        </button>
                      </div>
                    </div>

                    <div className="crop-summary-chips">
                      {activeSubParcels.length === 0 ? (
                        <div style={{ padding: '12px 6px', textAlign: 'center', color: 'var(--color-text-secondary)', fontSize: '0.76rem' }}>
                          {isAr
                            ? 'لا توجد أحواض زراعية حالياً. استخدم أدوات التحديد بالمربعات أو الرسم الحر لإضافة حوض'
                            : 'Aucune parcelle définie. Utilisez le tracé pour en ajouter.'}
                        </div>
                      ) : (
                        activeSubParcels.map((p) => {
                          const crop = getCropInfo(p.cropId);
                          const isSelected = selectedSubParcel?.id === p.id;
                          return (
                            <div
                              key={p.id}
                              className={`subparcel-chip-row ${isSelected ? 'is-active' : ''}`}
                              onClick={() => setSelectedSubParcel(p)}
                            >
                              <span
                                className="subparcel-chip-icon"
                                style={{ background: crop.bgLight, color: crop.color }}
                              >
                                <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: crop.color, display: 'inline-block' }} />
                              </span>
                              <div className="subparcel-chip-text">
                                <strong className="subparcel-chip-name">{getParcelDisplayName(p, i18n.language)}</strong>
                                <span className="subparcel-chip-meta">
                                  {getCropName(crop, i18n.language)} • {Math.round(p.areaM2 * 10) / 10} {isAr ? 'م²' : 'm²'} • X:{p.x}m Y:{p.y}m
                                </span>
                              </div>
                              <div className="subparcel-chip-actions" onClick={(e) => e.stopPropagation()}>
                                <button
                                  type="button"
                                  className="btn-chip-action"
                                  title={isAr ? 'تعديل المحصول' : (i18n.language === 'en' ? 'Edit crop' : 'Modifier')}
                                  onClick={() => handleEditSubParcel(p)}
                                >
                                  <Edit2 size={12} />
                                </button>
                                <button
                                  type="button"
                                  className="btn-chip-action btn-chip-action--danger"
                                  title={isAr ? 'حذف الحوض' : (i18n.language === 'en' ? 'Delete parcel' : 'Supprimer')}
                                  onClick={() => handleDeleteSubParcel(p.id)}
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* Moisture Stats */}
                  <div style={{ marginTop: 'var(--spacing-base)' }}>
                    <span className="detail-label" style={{ fontWeight: 'bold' }}>
                      {t('field.inspectionResults')}
                    </span>
                    <div className="moisture-stats-grid">
                      <div className="moisture-stat-box" style={{ background: 'rgba(109, 153, 118, 0.1)' }}>
                        <div className="moisture-stat-num" style={{ color: '#3d6b47' }}>
                          {moistureCounts.sufficient}
                        </div>
                        <div className="moisture-stat-label">{t('field.moisture.sufficient')}</div>
                      </div>

                      <div className="moisture-stat-box" style={{ background: 'rgba(217, 164, 65, 0.1)' }}>
                        <div className="moisture-stat-num" style={{ color: '#9a7320' }}>
                          {moistureCounts.moderate}
                        </div>
                        <div className="moisture-stat-label">{t('field.moisture.moderate')}</div>
                      </div>

                      <div className="moisture-stat-box" style={{ background: 'rgba(201, 103, 85, 0.1)' }}>
                        <div className="moisture-stat-num" style={{ color: 'var(--color-critical)' }}>
                          {moistureCounts.low}
                        </div>
                        <div className="moisture-stat-label">{t('field.moisture.low')}</div>
                      </div>

                      <div className="moisture-stat-box" style={{ background: 'rgba(105, 168, 183, 0.1)' }}>
                        <div className="moisture-stat-num" style={{ color: 'var(--color-water-dark)' }}>
                          {moistureCounts.excess}
                        </div>
                        <div className="moisture-stat-label">{t('field.moisture.excess')}</div>
                      </div>
                    </div>
                  </div>

                  {/* Launch AI Advisor CTA */}
                  <button
                    type="button"
                    className="btn-launch-ai-advisor"
                    onClick={() => setActiveTab('ai_advisor')}
                  >
                    <Metric3DIcon type="robot" size={22} />
                    <span>
                      {isAr
                        ? 'عرض مستشار الذكاء الاصطناعي للري'
                        : isFr
                        ? 'Ouvrir Conseiller IA d\'irrigation'
                        : 'Open AI Irrigation Advisor'}
                    </span>
                  </button>
                </>
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--color-text-secondary)' }}>
                  <MapPin size={36} strokeWidth={1.5} style={{ marginBottom: 8 }} />
                  <p>{t('field.noField')}</p>
                  <button
                    className="btn-primary"
                    onClick={() => setShowFarmForm(true)}
                    style={{ marginTop: 12, padding: '8px 16px' }}
                  >
                    {t('field.addField')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* AI Smart Irrigation Advisor View */
        <AiIrrigationAdvisor
          farm={farm}
          zones={zonesList}
          measurements={measurements}
          weather={weatherData || {}}
          cropsMap={cropsMap}
          onSelectZone={(zone) => {
            setInspectZone(zone);
            setHighlightedZoneId(zone?.id);
          }}
          onApplyPlan={(plan) => {
            showToast(
              isAr
                ? `تم تفعيل خطة الري المقترحة بنجاح: تم توفير ${plan.waterSavingsPercent}٪ من المياه`
                : `Plan IA activé : ${plan.waterSavingsPercent}% d'eau économisés`,
              'success'
            );
          }}
        />
      )}

      {/* Reports & Measurements Table Section with (X, Y, Z) and Crops */}
      <div className="reports-card">
        <div className="reports-card__header">
          <h2 className="field-details-title">
            {isAr ? 'سجل الأحواض والإحداثيات الدقيقة (X, Y, Z) والقياسات' : 'Registre des parcelles, coordonnées (X,Y,Z) et mesures'}
          </h2>
          <div className="reports-card__actions">
            <button className="btn-tool" onClick={handleExportCSV} aria-label={t('field.exportCSV')}>
              <FileSpreadsheet size={16} />
              <span>{t('field.exportCSV')}</span>
            </button>
            <button className="btn-tool" onClick={handleExportGeoJSON} aria-label={t('field.exportGeoJSON')}>
              <Download size={16} />
              <span>{t('field.exportGeoJSON')}</span>
            </button>
            <button className="btn-tool" onClick={handlePrint} aria-label={t('field.printReport')}>
              <Printer size={16} />
              <span>{t('field.printReport')}</span>
            </button>
          </div>
        </div>

        <div className="reports-card__body">
          {measurements.length > 0 ? (
            <table className="measurements-table">
              <thead>
                <tr>
                  <th>{isAr ? 'القطاع والمحصول' : 'Secteur & Culture'}</th>
                  <th>{isAr ? 'إحداثيات (X, Y, Z)' : 'Coordonnées (X, Y, Z)'}</th>
                  <th>{t('common.status')}</th>
                  <th>{t('common.percent')}</th>
                  <th>{t('field.coordinates')} (GPS)</th>
                  <th>{t('common.date')}</th>
                </tr>
              </thead>
              <tbody>
                {measurements.map((m, idx) => {
                  const crop = getCropInfo(m.cropId || cropsMap[m.zone] || 'tomato');
                  return (
                    <tr
                      key={m.id || idx}
                      onClick={() => {
                        const matched = zonesList.find((z) => z.label === m.zone);
                        if (matched) {
                          setHighlightedZoneId(matched.id);
                          setInspectZone(matched);
                        }
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      <td>
                        <div className="measurement-sector-cell">
                          {m.zone && <span className="zone-tag-badge">{m.zone}</span>}
                          <span className="zone-crop-tag" style={{ color: crop.color }}>
                            {crop.icon} {getCropName(crop, i18n.language)}
                          </span>
                        </div>
                      </td>
                      <td>
                        <strong className="coord-xyz-tag">
                          X:{m.position?.x?.toFixed(1) ?? '0.5'}m Y:{m.position?.y?.toFixed(1) ?? '0.5'}m Z:{m.position?.z?.toFixed(1) ?? '125.4'}m
                        </strong>
                      </td>
                      <td>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            color: getMoistureColor(m.moistureStatus),
                            fontWeight: 'bold',
                          }}
                        >
                          <span
                            style={{
                              width: 8,
                              height: 8,
                              borderRadius: '50%',
                              background: getMoistureColor(m.moistureStatus),
                            }}
                          />
                          {getMoistureLabel(m.moistureStatus, t)}
                        </span>
                      </td>
                      <td><strong>{m.moisturePercent}%</strong></td>
                      <td style={{ fontFamily: 'monospace', fontSize: 11 }}>
                        {m.coordinates?.latitude?.toFixed(5)}, {m.coordinates?.longitude?.toFixed(5)}
                      </td>
                      <td>{new Date(m.timestamp).toLocaleTimeString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--color-text-secondary)' }}>
              {t('common.noData')}
            </div>
          )}
        </div>
      </div>

      {/* Sub-Parcel Crop Selection & Attribution Modal */}
      {showCropModal && (
        <SubParcelCropModal
          isOpen={showCropModal}
          initialData={editingSubParcel || activeSubParcelDraft}
          calculatedArea={activeSubParcelDraft?.areaM2 || editingSubParcel?.areaM2 || 1}
          calculatedCoords={{
            x: activeSubParcelDraft?.x ?? editingSubParcel?.x ?? 0,
            y: activeSubParcelDraft?.y ?? editingSubParcel?.y ?? 0,
            z: activeSubParcelDraft?.z ?? editingSubParcel?.z ?? 125.4,
          }}
          onSave={handleSaveSubParcel}
          onClose={() => {
            setShowCropModal(false);
            setEditingSubParcel(null);
            setActiveSubParcelDraft(null);
            setSubParcelPoints([]);
          }}
        />
      )}

      {/* Field Definition & Parcel Workshop Modal */}
      {showFarmForm && (
        <FieldDefinitionModal
          initialData={farm}
          onSave={handleSaveFarm}
          onCancel={() => setShowFarmForm(false)}
        />
      )}

      {/* Parcel Inspector Modal (X, Y, Z & AI Irrigation) */}
      {inspectZone && (
        <ParcelInspectorModal
          zone={inspectZone}
          farm={farm}
          currentMoisture={
            measurements.find((m) => m.zone === inspectZone.label)?.moisturePercent ?? 38
          }
          weather={weatherData?.daily?.[0] || {}}
          onClose={() => setInspectZone(null)}
          onUpdateCrop={handleUpdateParcelCrop}
          onStartIrrigation={(z, rec) => {
            showToast(
              isAr
                ? `تم إطلاق الري بالتنقيط بنجاح للقطاع ${z.label} (${rec.recommendedDripMinutes} دقيقة)`
                : `Irrigation goutte-à-goutte lancée pour le secteur ${z.label} (${rec.recommendedDripMinutes} min)`,
              'success'
            );
          }}
        />
      )}

      {/* Confirmation Dialogs */}
      <ConfirmDialog
        isOpen={showConfirmDelete}
        title={t('field.deleteField')}
        message={t('common.confirmDelete')}
        variant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setShowConfirmDelete(false)}
      />

      <ConfirmDialog
        isOpen={showConfirmReset}
        title={t('field.resetDemo')}
        message={t('common.confirmReset')}
        variant="danger"
        onConfirm={handleResetDemoConfirm}
        onCancel={() => setShowConfirmReset(false)}
      />
    </div>
  );
}
