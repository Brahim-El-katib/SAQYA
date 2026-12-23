import { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  Play,
  Pause,
  Square,
  RotateCcw,
  Wifi,
  CheckCircle,
  AlertTriangle,
  Battery,
  BatteryMedium,
  BatteryLow,
  BatteryWarning,
  Cpu,
  Clock,
  Layers,
  MapPin,
  Check,
  Loader2,
  BarChart2,
  ChevronDown,
  ChevronUp,
  Globe,
  Satellite,
  Bot,
  BarChart3,
  Leaf,
  Target,
  Droplets,
} from 'lucide-react';

import { useRobot } from '../../contexts/RobotContext';
import { useFarm } from '../../contexts/FarmContext';
import { useNotifications } from '../../contexts/NotificationContext';
import { DEMO_SUB_PARCELS } from '../../data/demoField';
import { getCropInfo, getCropName, getParcelDisplayName, getFarmDisplayName } from '../../data/cropsCatalogue';
import { getMoistureColor } from '../../features/weather/services/recommendationEngine';
import RobotIllustration from '../../components/robot/RobotIllustration';
import RobotMissionMap from '../../components/robot/RobotMissionMap';
import './MyRobot.css';

export default function MyRobot() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const { farm } = useFarm();
  const robot = useRobot();
  const { showToast } = useNotifications();

  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
  const [viewMode, setViewMode] = useState('map'); // 'map' | 'illustration'
  const [showResults, setShowResults] = useState(true);

  // Connection check
  const handleCheckConnection = async () => {
    setIsVerifying(true);
    setVerificationResult(null);

    try {
      const res = await robot.checkConnection();
      setIsVerifying(false);
      setVerificationResult(res);
      showToast(t('robot.simulationActive'), 'info');
    } catch (err) {
      setIsVerifying(false);
      showToast(t('common.operationFailed'), 'error');
    }
  };

  // Battery icon helper
  const BatteryIcon = useMemo(() => {
    const p = robot.batteryPercent ?? 100;
    if (p > 75) return Battery;
    if (p > 40) return BatteryMedium;
    if (p > 15) return BatteryLow;
    return BatteryWarning;
  }, [robot.batteryPercent]);

  // Available sub-parcels in the field
  const subParcels = useMemo(() => {
    if (farm?.subParcels && farm.subParcels.length > 0) return farm.subParcels;
    if (!farm || farm.id === 'CMC-FIELD-01') return DEMO_SUB_PARCELS;
    return [];
  }, [farm]);

  // Helper to get clean parcel title localized into the active language
  const getCleanParcelName = (name, cropId) => {
    return getParcelDisplayName({ name, cropId }, i18n.language);
  };

  // Target Parcel Info
  const activeParcel = useMemo(() => {
    if (robot.targetParcelId === 'all' || !robot.targetParcelId) {
      return {
        id: 'all',
        name: isAr ? 'الأرض كاملة' : (i18n.language === 'en' ? 'Entire Field' : 'Toute la parcelle'),
        cropId: farm?.cropType || 'tomato',
        icon: null,
      };
    }
    const found = subParcels.find((p) => p.id === robot.targetParcelId);
    if (!found) {
      const crop = getCropInfo(robot.targetParcelCropId || 'potato');
      return {
        id: robot.targetParcelId,
        name: getParcelDisplayName({ name: robot.targetParcelName, cropId: robot.targetParcelCropId }, i18n.language),
        cropId: robot.targetParcelCropId || 'potato',
        icon: crop.icon || '🥔',
        cropName: getCropName(crop, i18n.language),
      };
    }
    const crop = getCropInfo(found.cropId);
    return {
      ...found,
      name: getParcelDisplayName(found, i18n.language),
      cropName: getCropName(crop, i18n.language),
      icon: crop.icon || '🌱',
      cropColor: crop.color,
    };
  }, [robot.targetParcelId, robot.targetParcelName, robot.targetParcelCropId, subParcels, farm, isAr, i18n.language]);

  // Parcel-specific Inspection Results
  const parcelResults = useMemo(() => {
    const route = robot.patrolRoute || [];
    const visited = robot.visitedZones || {};

    const measuredPoints = [];
    route.forEach((pt) => {
      if (visited[pt.zone]) {
        measuredPoints.push({
          ...pt,
          ...visited[pt.zone],
        });
      }
    });

    const totalCount = route.length;
    const measuredCount = measuredPoints.length;

    if (measuredCount === 0) {
      return {
        hasData: false,
        totalCount,
        measuredCount: 0,
        averageMoisture: 0,
        overallStatus: 'not_inspected',
        measuredPoints: [],
      };
    }

    const avgMoisture = Math.round(
      measuredPoints.reduce((sum, p) => sum + (p.moisturePercent || 0), 0) / measuredCount
    );

    const sufficientCount = measuredPoints.filter((p) => p.moistureStatus === 'sufficient').length;
    const moderateCount = measuredPoints.filter((p) => p.moistureStatus === 'moderate').length;
    const lowCount = measuredPoints.filter((p) => p.moistureStatus === 'low').length;
    const excessCount = measuredPoints.filter((p) => p.moistureStatus === 'excess').length;

    let overallStatus = 'sufficient';
    if (lowCount > 0 && lowCount >= sufficientCount) overallStatus = 'low';
    else if (moderateCount > sufficientCount) overallStatus = 'moderate';
    else if (excessCount > 0 && excessCount >= sufficientCount) overallStatus = 'excess';

    return {
      hasData: true,
      totalCount,
      measuredCount,
      averageMoisture: avgMoisture,
      overallStatus,
      sufficientCount,
      moderateCount,
      lowCount,
      excessCount,
      measuredPoints,
    };
  }, [robot.patrolRoute, robot.visitedZones]);

  // Initial placement of robot at target parcel entrance when idle
  useEffect(() => {
    if (farm && !robot.currentPosition && robot.operatingState === 'idle') {
      robot.setTargetParcel(farm, robot.targetParcelId || 'all');
    }
  }, [farm, robot.currentPosition, robot.operatingState, robot.targetParcelId, robot.setTargetParcel]);

  const handleSelectParcel = (parcelId) => {
    if (isRunning) return;
    robot.setTargetParcel(farm, parcelId);
  };

  // Simulation controls
  const handleStartSimulation = () => {
    if (!farm) {
      showToast(t('robot.noFieldWarning'), 'warning');
      return;
    }
    setViewMode('map');
    robot.startSimulation(farm, robot.targetParcelId);
    showToast(t('activity.simulationStarted'), 'info');
  };

  const handlePauseSimulation = () => {
    robot.pauseSimulation();
  };

  const handleResumeSimulation = () => {
    if (farm) {
      setViewMode('map');
      robot.resumeSimulation(farm);
    }
  };

  const handleStopSimulation = () => {
    robot.stopSimulation();
    showToast(t('activity.simulationStopped'), 'info');
  };

  const handleResetSimulation = () => {
    robot.resetSimulation();
    setVerificationResult(null);
    showToast(t('common.operationSuccess'), 'info');
  };

  const isRunning = robot.operatingState === 'running';
  const isPaused = robot.operatingState === 'paused';

  return (
    <div className="my-robot">
      {/* Header */}
      <div className="my-robot-header">
        <div>
          <h1 className="my-robot-header__title">{t('robot.title')}</h1>
          <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
            {robot.robotId}
          </span>
        </div>
      </div>

      {/* Main Grid: Visual & Status on Left, Controls & Connection on Right */}
      <div className="robot-layout-grid">
        {/* Left Column: Robot Visual & Main Status */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xl)' }}>
          {/* Visual Presentation Card with Mission Map / Illustration Switcher */}
          <div className="robot-visual-card">
            <div className="robot-view-switcher" role="tablist">
              <button
                type="button"
                className={`btn-view-tab ${viewMode === 'map' ? 'active' : ''}`}
                onClick={() => setViewMode('map')}
                role="tab"
                aria-selected={viewMode === 'map'}
              >
                <Satellite size={15} style={{ display: 'inline', marginInlineEnd: 6, verticalAlign: 'middle' }} />
                <span>{t('robot.fieldMissionMap')}</span>
              </button>
              <button
                type="button"
                className={`btn-view-tab ${viewMode === 'illustration' ? 'active' : ''}`}
                onClick={() => setViewMode('illustration')}
                role="tab"
                aria-selected={viewMode === 'illustration'}
              >
                <Bot size={15} style={{ display: 'inline', marginInlineEnd: 6, verticalAlign: 'middle' }} />
                <span>{t('robot.robotModelView')}</span>
              </button>
            </div>

            {viewMode === 'map' ? (
              <RobotMissionMap farm={farm} robot={robot} />
            ) : (
              <RobotIllustration isScanning={isRunning} />
            )}
          </div>

          {/* Dedicated Target Parcel Results Card — مباشرة تحت الروبوت / الخريطة */}
          <div className="parcel-results-section">
            <button
              type="button"
              className={`btn-parcel-results-toggle ${showResults ? 'active' : ''}`}
              onClick={() => setShowResults((prev) => !prev)}
            >
              <div className="btn-results-left">
                <BarChart3 size={16} className="results-icon" style={{ color: 'var(--color-primary)' }} />
                <span className="results-title">
                  {isAr
                    ? `نتائج فحص ${activeParcel.name}`
                    : i18n.language === 'en'
                    ? `Inspection Results: ${activeParcel.name}`
                    : `Résultats d'inspection: ${activeParcel.name}`}
                </span>
                <span className="results-badge-emoji">
                  {activeParcel.icon ? (
                    activeParcel.icon
                  ) : (
                    <Globe size={15} style={{ display: 'inline', verticalAlign: 'middle', color: 'var(--color-primary)' }} />
                  )}
                </span>
              </div>
              <div className="btn-results-right">
                {parcelResults.hasData ? (
                  <span className={`results-status-tag ${parcelResults.overallStatus}`}>
                    {parcelResults.averageMoisture}% • {
                      parcelResults.overallStatus === 'sufficient' ? (
                        <>
                          <Droplets size={12} style={{ display: 'inline', marginInlineEnd: 4, verticalAlign: 'middle' }} />
                          <span>{isAr ? 'شاربة' : 'Optimal'}</span>
                        </>
                      ) : parcelResults.overallStatus === 'low' ? (
                        <>
                          <AlertTriangle size={12} style={{ display: 'inline', marginInlineEnd: 4, verticalAlign: 'middle' }} />
                          <span>{isAr ? 'عطشانة' : i18n.language === 'en' ? 'Dry' : 'Sec'}</span>
                        </>
                      ) : (
                        <>
                          <Leaf size={12} style={{ display: 'inline', marginInlineEnd: 4, verticalAlign: 'middle' }} />
                          <span>{isAr ? 'معتدلة' : i18n.language === 'en' ? 'Moderate' : 'Modéré'}</span>
                        </>
                      )
                    }
                  </span>
                ) : (
                  <span className="results-status-tag pending">
                    {isRunning
                      ? (isAr ? 'جارٍ الفحص...' : i18n.language === 'en' ? 'Scanning...' : 'En cours...')
                      : (isAr ? 'في انتظار الفحص' : i18n.language === 'en' ? 'Pending Inspection' : 'En attente')}
                  </span>
                )}
                {showResults ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </div>
            </button>

            {showResults && (
              <div className="parcel-results-card">
                <div className="parcel-results-card__header">
                  <div className="parcel-results-title-group">
                    <span className="parcel-icon-large">{activeParcel.icon}</span>
                    <div>
                      <h3 className="parcel-results-name">{activeParcel.name}</h3>
                      <span className="parcel-results-sub">
                        {activeParcel.cropName ? `${isAr ? 'المحصول' : i18n.language === 'en' ? 'Crop' : 'Culture'}: ${activeParcel.cropName}` : ''}
                        {activeParcel.areaM2 ? ` • ${activeParcel.areaM2} ${isAr ? 'م²' : 'm²'}` : ''}
                      </span>
                    </div>
                  </div>
                  <div className="parcel-kpi-badge">
                    <span className="kpi-label">{isAr ? 'معدل الرطوبة' : i18n.language === 'en' ? 'Average Moisture' : 'Humidité moyenne'}</span>
                    <span
                      className="kpi-value"
                      style={{
                        color: parcelResults.hasData
                          ? getMoistureColor(parcelResults.overallStatus)
                          : 'var(--color-text-secondary)',
                      }}
                    >
                      {parcelResults.hasData ? `${parcelResults.averageMoisture}%` : '---'}
                    </span>
                  </div>
                </div>

                <div className="parcel-results-card__body">
                  {parcelResults.hasData ? (
                    <>
                      {/* Diagnostic Recommendation Box in Moroccan Arabic / French / English */}
                      <div className={`parcel-advice-box ${parcelResults.overallStatus}`}>
                        <div className="advice-icon">
                          {parcelResults.overallStatus === 'sufficient' ? (
                            <Droplets size={24} color="#0284c7" />
                          ) : parcelResults.overallStatus === 'low' ? (
                            <AlertTriangle size={24} color="#d97706" />
                          ) : (
                            <Leaf size={24} color="#16a34a" />
                          )}
                        </div>
                        <div className="advice-content">
                          <span className="advice-title">
                            {parcelResults.overallStatus === 'sufficient'
                              ? (isAr ? 'الأرض شاربة مزيان (رطوبة كافية)' : i18n.language === 'en' ? 'Well-Irrigated Soil (Sufficient Moisture)' : 'Sol bien irrigué')
                              : parcelResults.overallStatus === 'low'
                              ? (isAr ? 'الأرض عطشانة وناشفة (خاصها السقي عاجلاً)' : i18n.language === 'en' ? 'Dry Soil — Irrigation Urgently Required' : 'Sol sec — Irrigation requise')
                              : (isAr ? 'رطوبة معتدلة ومستقرة' : i18n.language === 'en' ? 'Moderate and Stable Moisture' : 'Humidité modérée')}
                          </span>
                          <p className="advice-text">
                            {parcelResults.overallStatus === 'sufficient'
                              ? (isAr ? 'هاد الحوض شارب مزيان والرطوبة كافية للمحصول، ما كاينش حاجة للسقي دابا.' : i18n.language === 'en' ? 'This parcel has optimal soil moisture. No irrigation is needed at this time.' : 'Cette parcelle dispose d\'une bonne humidité, aucun arrosage nécessaire aujourd\'hui.')
                              : parcelResults.overallStatus === 'low'
                              ? (isAr ? 'نسبة الرطوبة منخفضة، خاص الفلاح يطلق السقي فهاد الحوض باش المحصول ما يضرش.' : i18n.language === 'en' ? 'Soil moisture level is low. Start irrigation in this parcel to prevent crop stress.' : 'Niveau d\'humidité faible, il est recommandé de démarrer l\'irrigation.')
                              : (isAr ? 'الرطوبة متوسطة ومعتدلة، يُفضل مراقبة الحوض فالعشية.' : i18n.language === 'en' ? 'Moisture is in the acceptable range. Routine monitoring is recommended later today.' : 'Humidité stable, surveillance recommandée en fin de journée.')}
                          </p>
                        </div>
                      </div>

                      {/* Squares Breakdown Table/Pills */}
                      <div className="parcel-squares-section">
                        <span className="squares-section-title">
                          {isAr ? 'تفاصيل مربعات هذا الحوض' : i18n.language === 'en' ? 'Square-by-Square Details' : 'Détail des zones de cette parcelle'} ({parcelResults.measuredCount}/{parcelResults.totalCount})
                        </span>
                        <div className="parcel-squares-list">
                          {parcelResults.measuredPoints.map((pt) => {
                            return (
                              <div key={pt.zone} className="parcel-square-item">
                                <span className="square-code">{pt.zone}</span>
                                <span className="square-coords">
                                  {pt.x !== undefined ? `X:${pt.x}m Y:${pt.y}m` : ''}
                                </span>
                                <span
                                  className="square-moisture-tag"
                                  style={{
                                    background: getMoistureColor(pt.moistureStatus),
                                    color: '#ffffff',
                                  }}
                                >
                                  {pt.moisturePercent}% • {
                                    pt.moistureStatus === 'sufficient'
                                      ? (isAr ? 'شاربة' : 'Optimal')
                                      : pt.moistureStatus === 'low'
                                      ? (isAr ? 'عطشانة' : i18n.language === 'en' ? 'Dry' : 'Sec')
                                      : (isAr ? 'معتدلة' : i18n.language === 'en' ? 'Moderate' : 'Modéré')
                                  }
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="parcel-no-results">
                      <Satellite size={36} style={{ color: 'var(--color-primary)', margin: '0 auto 12px', display: 'block', opacity: 0.75 }} />
                      <p className="no-results-text">
                        {isRunning
                          ? (isAr ? `الروبوت يفحص حالياً ${activeParcel.name}... ستظهر القياسات مباشرة هنا.` : i18n.language === 'en' ? `Rover is inspecting ${activeParcel.name}... Live telemetry will appear here.` : `Inspection en cours pour ${activeParcel.name}...`)
                          : (isAr ? `لم يتم فحص ${activeParcel.name} بعد. اضغط على الزر لبدء الفحص وعرض القياسات.` : i18n.language === 'en' ? `${activeParcel.name} has not been inspected yet. Click below to start patrol.` : `Aucune mesure pour ${activeParcel.name}. Cliquez sur Démarrer l'inspection.`)}
                      </p>
                      {!isRunning && (
                        <button
                          type="button"
                          className="btn-quick-inspect"
                          onClick={handleStartSimulation}
                        >
                          <Play size={14} />
                          <span>
                            {isAr
                              ? `بدء فحص ${activeParcel.name} الآن`
                              : i18n.language === 'en'
                              ? `Start inspecting ${activeParcel.name} now`
                              : `Démarrer l'inspection de ${activeParcel.name}`}
                          </span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Robot Status Panel */}
          <div className="robot-card">
            <div className="robot-card__header">
              <h2 className="robot-card__title">{t('robot.connectionStatus')}</h2>
            </div>

            <div className="robot-card__body">
              <div className="robot-status-grid">
                <div className="status-item">
                  <span className="status-item__label">{t('robot.operatingState')}</span>
                  <span className="status-item__value">
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        background: isRunning ? '#6D9976' : isPaused ? '#D9A441' : '#758078',
                      }}
                    />
                    {isRunning
                      ? t('robot.states.running')
                      : isPaused
                      ? t('robot.states.paused')
                      : t('robot.robotNotConnected')}
                  </span>
                </div>

                <div className="status-item">
                  <span className="status-item__label">{t('robot.batteryLevel')}</span>
                  <span className="status-item__value">
                    <BatteryIcon size={18} color="var(--color-primary)" />
                    {isRunning || isPaused
                      ? `${robot.batteryPercent}%`
                      : t('robot.batteryUnavailable')}
                  </span>
                </div>

                <div className="status-item">
                  <span className="status-item__label">{t('robot.currentField')}</span>
                  <span className="status-item__value">
                    <MapPin size={16} />
                    <span>{getFarmDisplayName(farm, i18n.language) || t('field.noField')}</span>
                  </span>
                  {robot.targetParcelName && (
                    <span style={{ fontSize: 'var(--font-size-xs)', color: '#D97706', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Target size={13} />
                      <span>{getParcelDisplayName({ name: robot.targetParcelName, cropId: robot.targetParcelCropId }, i18n.language)}</span>
                    </span>
                  )}
                </div>

                <div className="status-item">
                  <span className="status-item__label">{t('robot.measurementsCount')}</span>
                  <span className="status-item__value">
                    <Layers size={16} />
                    {isRunning || isPaused || robot.measurementsCount > 0
                      ? robot.measurementsCount
                      : t('common.noData')}
                  </span>
                </div>
              </div>

              {/* Mission Progress Bar if Active */}
              <div style={{ marginTop: 'var(--spacing-sm)' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 'var(--font-size-xs)',
                    color: 'var(--color-text-secondary)',
                    marginBottom: 4,
                  }}
                >
                  <span>{t('robot.missionProgress')}</span>
                  <span>{robot.missionProgress || 0}%</span>
                </div>
                <div className="progress-bar-wrap" style={{ height: 10 }}>
                  <div
                    className="progress-bar-fill"
                    style={{
                      width: `${robot.missionProgress || 0}%`,
                      background: robot.operatingState === 'completed' ? '#6D9976' : 'var(--color-primary)',
                    }}
                  />
                </div>
              </div>

              {robot.lastActivity && (
                <div
                  style={{
                    fontSize: 'var(--font-size-xs)',
                    color: 'var(--color-text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    marginTop: 'var(--spacing-xs)',
                  }}
                >
                  <Clock size={12} />
                  <span>
                    {t('robot.lastActivity')}: {new Date(robot.lastActivity).toLocaleTimeString()}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Connection verification, Controls & Integration note */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xl)' }}>
          {/* Connection Verification Card */}
          <div className="connection-verify-card">
            <h2 style={{ fontSize: 'var(--font-size-md)', fontWeight: 'bold' }}>
              {t('robot.checkConnection')}
            </h2>

            <button
              className="btn-verify"
              onClick={handleCheckConnection}
              disabled={isVerifying || isRunning}
            >
              {isVerifying ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  <span>{t('robot.connectingCheck')}</span>
                </>
              ) : (
                <>
                  <Wifi size={18} />
                  <span>{t('robot.checkConnection')}</span>
                </>
              )}
            </button>

            {/* Connection Check Result Panel */}
            {verificationResult && (
              <div className="connection-result-box">
                <span className="connection-result-status">
                  <CheckCircle size={16} color="var(--color-primary)" />
                  {t('robot.robotNotConnected')} — {t('robot.readyToConnect')}
                </span>
                <span className="connection-result-desc">
                  {t('robot.futureIntegrationDesc')}
                </span>
              </div>
            )}
          </div>

          {/* Simulation Controls Panel */}
          <div className="robot-card">
            <div className="robot-card__header">
              <h2 className="robot-card__title">{t('robot.simulationControls')}</h2>
            </div>

            <div className="robot-card__body">
              {!farm ? (
                <div
                  style={{
                    padding: 'var(--spacing-base)',
                    background: 'var(--color-warning-bg)',
                    borderRadius: 'var(--radius-md)',
                    fontSize: 'var(--font-size-sm)',
                    color: '#79530e',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <AlertTriangle size={16} />
                    <span>{t('robot.noFieldWarning')}</span>
                  </div>
                  <Link to="/field" className="btn-primary" style={{ alignSelf: 'flex-start', padding: '6px 14px', textDecoration: 'none' }}>
                    {t('dashboard.createFarm')}
                  </Link>
                </div>
              ) : (
                <div className="sim-controls-wrapper">
                  {/* Sub-parcels Target Selection (تحديد الحوض المستهدف للفحص) */}
                  <div className="target-selection-box">
                    <div className="target-selection-header">
                      <span className="target-selection-title" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Target size={15} style={{ color: 'var(--color-primary)' }} />
                        <span>{t('robot.selectTargetParcel', 'تحديد الحوض المستهدف للفحص')}</span>
                      </span>
                      {robot.targetParcelId !== 'all' && robot.targetParcelName && (
                        <span className="target-badge-pill">
                          {getParcelDisplayName({ name: robot.targetParcelName, cropId: robot.targetParcelCropId }, i18n.language)}
                        </span>
                      )}
                    </div>

                    <div className="target-parcels-grid">
                      {/* Entire Field Card */}
                      <button
                        type="button"
                        className={`target-parcel-btn ${robot.targetParcelId === 'all' || !robot.targetParcelId ? 'active' : ''}`}
                        onClick={() => handleSelectParcel('all')}
                        disabled={isRunning}
                      >
                        <div className="target-btn-start">
                          <Globe size={18} className="target-btn-icon" style={{ color: 'var(--color-primary)' }} />
                          <div className="target-btn-text">
                            <span className="target-btn-name">{t('robot.entireField', 'الأرض كاملة (فحص شامل)')}</span>
                            <span className="target-btn-area">{farm?.areaSquareMeters || 9} {isAr ? 'م²' : 'm²'}</span>
                          </div>
                        </div>
                        {(robot.targetParcelId === 'all' || !robot.targetParcelId) && (
                          <Check size={16} className="target-btn-check" />
                        )}
                      </button>

                      {/* Sub-parcels */}
                      {subParcels.map((sp) => {
                        const crop = getCropInfo(sp.cropId);
                        const isSelected = robot.targetParcelId === sp.id;
                        const cleanName = getParcelDisplayName(sp, i18n.language);
                        return (
                          <button
                            key={sp.id}
                            type="button"
                            className={`target-parcel-btn ${isSelected ? 'active' : ''}`}
                            onClick={() => handleSelectParcel(sp.id)}
                            disabled={isRunning}
                          >
                            <div className="target-btn-start">
                              {isSelected ? (
                                <span className="target-btn-icon">{crop.icon || '🌱'}</span>
                              ) : (
                                <span className="target-btn-bullet" />
                              )}
                              <div className="target-btn-text">
                                <span className="target-btn-name">{cleanName}</span>
                                <span className="target-btn-area">
                                  {sp.areaM2 ? `${sp.areaM2} ${isAr ? 'م²' : 'm²'}` : getCropName(crop, i18n.language)}
                                </span>
                              </div>
                            </div>
                            {isSelected && (
                              <Check size={16} className="target-btn-check" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="sim-controls-panel">
                    {!isRunning && !isPaused && (
                      <button
                        className="btn-sim btn-sim--primary"
                        onClick={handleStartSimulation}
                      >
                        <Play size={16} />
                        <span>
                          {activeParcel.id !== 'all'
                            ? `${t('robot.startParcelInspection', 'بدء فحص')} ${activeParcel.name}`
                            : t('robot.startSimulation', 'بدء الفحص الشامل')}
                        </span>
                      </button>
                    )}

                    {isRunning && (
                      <button className="btn-sim" onClick={handlePauseSimulation}>
                        <Pause size={16} />
                        <span>{t('robot.pauseSimulation')}</span>
                      </button>
                    )}

                    {isPaused && (
                      <button
                        className="btn-sim btn-sim--primary"
                        onClick={handleResumeSimulation}
                      >
                        <Play size={16} />
                        <span>{t('robot.resumeSimulation')}</span>
                      </button>
                    )}

                    {(isRunning || isPaused) && (
                      <button className="btn-sim btn-sim--danger" onClick={handleStopSimulation}>
                        <Square size={16} />
                        <span>{t('robot.stopSimulation')}</span>
                      </button>
                    )}

                    <button className="btn-sim" onClick={handleResetSimulation}>
                      <RotateCcw size={16} />
                      <span>{t('robot.resetSimulation')}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Future Integration Note */}
          <div className="integration-card">
            <div className="integration-icon">
              <Cpu size={24} />
            </div>
            <div>
              <h3 className="integration-title">{t('robot.futureIntegration')}</h3>
              <p className="integration-desc">{t('robot.futureIntegrationDesc')}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
