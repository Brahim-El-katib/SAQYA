// ==========================================================================
// SAQYA — Real-Time Robot Field Mission Patrol Map
// Live square-by-square agricultural rover patrol across real satellite parcels
// ==========================================================================

import { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  MapContainer,
  TileLayer,
  Rectangle,
  Polyline,
  Marker,
  Tooltip,
  Polygon,
  LayerGroup,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Target, Satellite, Map as MapIcon } from 'lucide-react';
import {
  generateZoneList,
  getFieldBounds,
} from '../../services/fieldGeometryService';
import { getCropInfo, getParcelDisplayName } from '../../data/cropsCatalogue';
import { DEMO_SUB_PARCELS } from '../../data/demoField';
import {
  getMoistureColor,
  getMoistureLabel,
} from '../../features/weather/services/recommendationEngine';
import './RobotMissionMap.css';

// Custom Animated Rover Patrol Icon
const roverPatrolIcon = L.divIcon({
  className: 'saqya-rover-marker-wrap',
  html: `
    <div class="rover-pulse-radar"></div>
    <div class="rover-pin-body">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="11" width="18" height="8" rx="3" fill="#244C39" stroke="#34D399"/>
        <circle cx="7" cy="19" r="2.5" fill="#111827" stroke="#34D399"/>
        <circle cx="17" cy="19" r="2.5" fill="#111827" stroke="#34D399"/>
        <path d="M12 11V6M10 6h4" stroke="#34D399" stroke-width="2.5"/>
        <circle cx="12" cy="4" r="1.5" fill="#F59E0B"/>
      </svg>
    </div>
  `,
  iconSize: [44, 44],
  iconAnchor: [22, 22],
  popupAnchor: [0, -22],
});

// Map View Adjuster when robot moves or field loads
function MapViewController({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.panTo(center, { animate: true, duration: 0.8 });
    }
  }, [center, map]);
  return null;
}

export default function RobotMissionMap({ farm, robot }) {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const [mapLayer, setMapLayer] = useState('satellite');

  // Compute parcel zones from farm grid or default
  const zones = useMemo(() => {
    if (!farm) return [];
    if (farm.grid && farm.grid.lat && farm.grid.lng) {
      return generateZoneList(
        farm.grid.lat,
        farm.grid.lng,
        farm.grid.width_m,
        farm.grid.height_m,
        farm.grid.n_rows,
        farm.grid.n_cols
      );
    }
    return [];
  }, [farm]);

  // Sub-parcels inside the field
  const subParcels = useMemo(() => {
    if (farm?.subParcels && farm.subParcels.length > 0) return farm.subParcels;
    if (!farm || farm.id === 'CMC-FIELD-01') return DEMO_SUB_PARCELS;
    return [];
  }, [farm]);

  // Overall bounds
  const mapCenter = useMemo(() => {
    if (robot.currentPosition?.lat && robot.currentPosition?.lng) {
      return [robot.currentPosition.lat, robot.currentPosition.lng];
    }
    if (robot.targetParcelId && robot.targetParcelId !== 'all') {
      const sp = subParcels.find((p) => p.id === robot.targetParcelId);
      if (sp?.center) return [sp.center[0], sp.center[1]];
    }
    if (farm?.grid?.lat && farm?.grid?.lng) {
      return [farm.grid.lat, farm.grid.lng];
    }
    if (farm?.boundary?.geometry?.coordinates?.[0]?.[0]) {
      const c = farm.boundary.geometry.coordinates[0][0];
      return [c[1], c[0]];
    }
    return [30.38974, -9.46356];
  }, [robot.currentPosition, robot.targetParcelId, farm, subParcels]);

  const isRunning = robot.operatingState === 'running';
  const visitedZones = robot.visitedZones || {};
  const currentZone = robot.currentZone;
  const currentData = robot.currentZoneData;
  const totalSteps = robot.patrolRoute?.length || zones.length || 1;
  const currentStep = robot.measurementsCount || 0;

  return (
    <div className="robot-mission-map-container">
      {/* Top Map Action Header */}
      <div className="mission-map-top-bar">
        <div className="mission-badge-status">
          <span className={`live-radar-dot ${isRunning ? 'active' : ''}`} />
          <span className="mission-status-text">
            {isRunning
              ? `${t('robot.inspectingZone')}: ${currentZone || '…'}`
              : robot.operatingState === 'completed'
              ? t('robot.missionComplete')
              : t('robot.livePatrol')}
          </span>
        </div>

        {/* Active Target Parcel Indicator */}
        <div className="mission-target-badge">
          <Target size={14} className="mission-target-icon" />
          <span className="mission-target-text">
            {robot.targetParcelName ? robot.targetParcelName.split('(')[0].trim() : (isAr ? 'الأرض كاملة' : 'Toute la parcelle')}
          </span>
        </div>

        {/* Speed Controls & Satellite Selector */}
        <div className="mission-controls-right">
          <div className="speed-selector-group">
            <span className="speed-label">{t('robot.speed')}:</span>
            {[1, 2, 4].map((spd) => (
              <button
                key={spd}
                type="button"
                className={`btn-speed-pill ${(robot.speedMultiplier || 1) === spd ? 'active' : ''}`}
                onClick={() => robot.setSpeedMultiplier(spd)}
              >
                {spd}x
              </button>
            ))}
          </div>

          <div className="layer-toggle-pill">
            <button
              type="button"
              className={`layer-sub-btn ${mapLayer === 'satellite' ? 'active' : ''}`}
              onClick={() => setMapLayer('satellite')}
              title={t('field.satellite', 'قمر اصطناعي')}
            >
              <Satellite size={14} />
            </button>
            <button
              type="button"
              className={`layer-sub-btn ${mapLayer === 'street' ? 'active' : ''}`}
              onClick={() => setMapLayer('street')}
              title={t('field.street', 'خريطة عادية')}
            >
              <MapIcon size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Leaflet Map Canvas */}
      <div className="mission-map-canvas">
        <MapContainer
          center={mapCenter}
          zoom={18}
          scrollWheelZoom={true}
          style={{ width: '100%', height: '100%' }}
        >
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

          <MapViewController center={mapCenter} zoom={18} />

          {/* Render Sub-Parcels — ONLY the chosen target parcel gets a clean permanent badge with its 1 emoji */}
          {subParcels.map((sp) => {
            if (!sp.polygon || sp.polygon.length === 0) return null;
            const isTarget = robot.targetParcelId === sp.id;
            const crop = getCropInfo(sp.cropId);
            const cropColor = crop.color || '#34D399';
            const cleanParcelTitle = getParcelDisplayName(sp, i18n.language);

            return (
              <LayerGroup key={sp.id}>
                <Polygon
                  positions={sp.polygon}
                  pathOptions={{
                    color: isTarget ? '#F59E0B' : 'rgba(255, 255, 255, 0.4)',
                    weight: isTarget ? 3.5 : 1.5,
                    fillColor: isTarget ? cropColor : 'rgba(0, 0, 0, 0.08)',
                    fillOpacity: isTarget ? 0.32 : 0.08,
                    dashArray: isTarget ? '6 4' : undefined,
                  }}
                  eventHandlers={{
                    click: () => {
                      if (!isRunning && robot.setTargetParcel) {
                        robot.setTargetParcel(farm, sp.id);
                      }
                    },
                  }}
                >
                  {isTarget ? (
                    <Tooltip
                      direction="center"
                      permanent={true}
                      className="sub-parcel-selected-tooltip"
                    >
                      <span className="selected-parcel-badge-inner">
                        <span className="badge-emoji">{crop.icon || '🌱'}</span>
                        <span className="badge-name">{cleanParcelTitle}</span>
                      </span>
                    </Tooltip>
                  ) : (
                    <Tooltip direction="center" permanent={false}>
                      <span>{crop.icon} {cleanParcelTitle}</span>
                    </Tooltip>
                  )}
                </Polygon>
              </LayerGroup>
            );
          })}

          {/* Render All Parcel Grid Squares — Clean & uncluttered without repeated emojis */}
          {zones.map((z) => {
            const isVisited = !!visitedZones[z.label];
            const isCurrent = currentZone === z.label && isRunning;
            const visitedData = visitedZones[z.label];
            const activeData = isCurrent ? (currentData || visitedData) : visitedData;

            // Unvisited squares start transparent / neutral
            let fillColor = 'rgba(255, 255, 255, 0.04)';
            let fillOpacity = 0.06;
            let strokeColor = 'rgba(255, 255, 255, 0.22)';
            let strokeWidth = 1;

            if (isCurrent && activeData) {
              // Current square being inspected by rover: glowing border + live moisture color
              fillColor = getMoistureColor(activeData.moistureStatus);
              fillOpacity = 0.85;
              strokeColor = '#FFFFFF';
              strokeWidth = 3;
            } else if (isVisited && visitedData) {
              // Square already visited: stays painted with its exact moisture color (شاربة أو عطشانة)
              fillColor = getMoistureColor(visitedData.moistureStatus);
              fillOpacity = 0.65;
              strokeColor = 'rgba(255, 255, 255, 0.7)';
              strokeWidth = 1.4;
            }

            const moistureVal = activeData?.moisturePercent;
            const moistureStatus = activeData?.moistureStatus;

            // Friendly Moroccan Arabic / French / English moisture indicator
            let moistureLabelText = '';
            if (moistureStatus === 'sufficient') {
              moistureLabelText = isAr ? 'شاربة' : 'Optimal';
            } else if (moistureStatus === 'moderate') {
              moistureLabelText = isAr ? 'معتدلة' : (i18n.language === 'en' ? 'Moderate' : 'Modéré');
            } else if (moistureStatus === 'low') {
              moistureLabelText = isAr ? 'عطشانة' : (i18n.language === 'en' ? 'Dry' : 'Sec');
            } else if (moistureStatus === 'excess') {
              moistureLabelText = isAr ? 'مشبعة' : (i18n.language === 'en' ? 'Excess' : 'Excès');
            }

            return (
              <Rectangle
                key={z.id}
                bounds={z.bounds}
                pathOptions={{
                  color: strokeColor,
                  weight: strokeWidth,
                  fillColor,
                  fillOpacity,
                  dashArray: isCurrent ? '4 4' : undefined,
                }}
              >
                {/* Tooltip is ONLY permanent on the active current square being measured */}
                <Tooltip
                  permanent={isCurrent}
                  direction="center"
                  className={`saqya-mission-zone-tooltip ${isCurrent ? 'current-active' : ''}`}
                >
                  <div className="mission-tooltip-content">
                    <span style={{ fontWeight: 'bold' }}>{z.label}</span>
                    {(isVisited || isCurrent) && moistureVal !== undefined && (
                      <span
                        className="tooltip-moisture"
                        style={{
                          background: getMoistureColor(moistureStatus),
                          color: '#FFFFFF',
                          fontWeight: 700,
                          fontSize: '10px',
                          padding: '1px 5px',
                          borderRadius: '4px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                        }}
                      >
                        {moistureVal}% • {moistureLabelText}
                      </span>
                    )}
                  </div>
                </Tooltip>
              </Rectangle>
            );
          })}

          {/* Polyline Breadcrumb Trail of Visited Squares */}
          {robot.patrolTrail && robot.patrolTrail.length > 1 && (
            <Polyline
              positions={robot.patrolTrail}
              pathOptions={{
                color: '#FCD34D',
                weight: 3.5,
                opacity: 0.9,
                dashArray: '6 6',
              }}
            />
          )}

          {/* Active Rover Marker */}
          {robot.currentPosition?.lat && (
            <Marker
              position={[robot.currentPosition.lat, robot.currentPosition.lng]}
              icon={roverPatrolIcon}
            >
              <Tooltip permanent={false} direction="top" offset={[0, -18]}>
                <span>
                  {t('robot.robotName')} • {currentZone ? `${t('robot.inspectingZone')}: ${currentZone}` : ''}
                </span>
              </Tooltip>
            </Marker>
          )}
        </MapContainer>
      </div>
    </div>
  );
}
