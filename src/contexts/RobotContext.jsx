import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import storageService from '../services/storageService';
import { useNotifications } from './NotificationContext';
import { generatePatrolRoute } from '../services/fieldGeometryService';
import { v4 as uuidv4 } from 'uuid';

const RobotContext = createContext();

export function useRobot() {
  return useContext(RobotContext);
}

// Default robot state
const defaultState = {
  robotId: 'SAQYA-ROBOT-01',
  connectionStatus: 'disconnected', // disconnected | simulationReady | connected
  operatingState: 'idle', // idle | running | paused | completed | error
  batteryPercent: 100,
  charging: false,
  currentFieldId: null,
  currentMissionId: null,
  targetParcelId: 'all',
  targetParcelName: null,
  targetParcelCropId: null,
  missionProgress: 0,
  measurementsCount: 0,
  currentPosition: null,
  currentZone: null,
  currentZoneData: null,
  visitedZones: {},
  patrolTrail: [],
  patrolRoute: [],
  speedMultiplier: 1,
  lastActivity: null,
  source: 'simulation',
};

export function RobotProvider({ children }) {
  const [state, setState] = useState(() => {
    const saved = storageService.getRobotState();
    if (saved) {
      // Reset running states on reload
      return {
        ...defaultState,
        ...saved,
        operatingState: saved.operatingState === 'running' ? 'idle' : saved.operatingState,
      };
    }
    return defaultState;
  });

  const { addNotification } = useNotifications();
  const simulationRef = useRef(null);
  const routeRef = useRef([]);
  const stepRef = useRef(0);
  const speedRef = useRef(1);
  const farmRef = useRef(null);
  const missionIdRef = useRef(null);
  const targetParcelNameRef = useRef(null);

  // Speed calculation: 1x = 1200ms, 2x = 600ms, 4x = 250ms (fast & nimble)
  const getSpeedDelay = (multiplier) => {
    if (multiplier >= 4) return 250;
    if (multiplier >= 2) return 600;
    return 1200;
  };

  // Keep speedRef synced
  useEffect(() => {
    speedRef.current = state.speedMultiplier || 1;
  }, [state.speedMultiplier]);

  // Save state changes
  useEffect(() => {
    storageService.saveRobotState(state);
  }, [state]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (simulationRef.current) {
        clearInterval(simulationRef.current);
      }
    };
  }, []);

  const updateState = useCallback((updates) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);


  const checkConnection = useCallback(() => {
    return new Promise((resolve) => {
      setTimeout(() => {
        updateState({
          connectionStatus: 'simulationReady',
          lastActivity: new Date().toISOString(),
        });
        resolve({
          success: true,
          mode: 'simulation',
          message: 'simulation_ready',
        });
      }, 1500);
    });
  }, [updateState]);

  const tickStep = useCallback(
    (farm, missionId) => {
      const currentStep = stepRef.current;
      const route = routeRef.current;
      const totalSteps = route.length;

      if (currentStep >= totalSteps) {
        // Mission complete
        if (simulationRef.current) {
          clearInterval(simulationRef.current);
          simulationRef.current = null;
        }

        setState((prev) => ({
          ...prev,
          operatingState: 'completed',
          missionProgress: 100,
          lastActivity: new Date().toISOString(),
        }));

        // Update mission in storage
        const missions = storageService.getMissions();
        const updatedMissions = missions.map((m) =>
          m.id === missionId
            ? { ...m, status: 'completed', endTime: new Date().toISOString(), measurementsCount: totalSteps }
            : m
        );
        storageService.saveMissions(updatedMissions);

        storageService.addActivity({
          type: 'simulationCompleted',
          fieldId: farm.id,
          missionId,
        });

        addNotification({
          category: 'mission',
          title: 'missionComplete',
          message: 'inspectionCompleted',
          fieldId: farm.id,
          missionId,
          source: 'simulation',
          conditionKey: `mission-complete-${missionId}`,
          conditionDate: new Date().toISOString().slice(0, 10),
        });

        return;
      }

      const point = route[currentStep];
      const progress = Math.round(((currentStep + 1) / totalSteps) * 100);
      const battery = Math.max(15, 100 - Math.round(((currentStep + 1) / totalSteps) * 25));

      // Realistic agricultural moisture measurement
      const baseThreshold = farm?.grid?.threshold || 40;
      // Slight variation around threshold to simulate dry, optimal and moist spots
      const noise = (Math.random() - 0.45) * 40;
      const moisturePercent = Math.max(12, Math.min(85, Math.round(baseThreshold + noise)));

      let moistureStatus;
      if (moisturePercent >= 60) moistureStatus = 'excess';
      else if (moisturePercent >= 40) moistureStatus = 'sufficient';
      else if (moisturePercent >= 25) moistureStatus = 'moderate';
      else moistureStatus = 'low';

      const measurement = {
        id: `MEAS-${uuidv4().slice(0, 8).toUpperCase()}`,
        fieldId: farm.id,
        missionId,
        zone: point.zone,
        zoneRow: point.row,
        zoneCol: point.col,
        zoneDesc: point.sectorDescAr,
        zoneDescFr: point.sectorDescFr,
        position: { x: point.col, y: point.row },
        coordinates: { latitude: point.lat, longitude: point.lng },
        moisturePercent,
        moistureStatus,
        timestamp: new Date().toISOString(),
        source: 'simulation',
      };

      storageService.addMeasurement(measurement);

      setState((prev) => {
        const nextTrail = [...(prev.patrolTrail || []), [point.lat, point.lng]];
        const nextVisited = {
          ...(prev.visitedZones || {}),
          [point.zone]: {
            moisturePercent,
            moistureStatus,
            bounds: point.bounds,
            lat: point.lat,
            lng: point.lng,
            timestamp: measurement.timestamp,
          },
        };

        return {
          ...prev,
          currentPosition: {
            lat: point.lat,
            lng: point.lng,
            bounds: point.bounds,
            zone: point.zone,
            row: point.row,
            col: point.col,
          },
          currentZone: point.zone,
          currentZoneData: {
            ...point,
            moisturePercent,
            moistureStatus,
          },
          visitedZones: nextVisited,
          patrolTrail: nextTrail,
          missionProgress: progress,
          measurementsCount: currentStep + 1,
          batteryPercent: battery,
          lastActivity: new Date().toISOString(),
        };
      });

      stepRef.current = currentStep + 1;
    },
    [addNotification]
  );

  // Update speed multiplier and dynamically reschedule running interval
  const setSpeedMultiplier = useCallback(
    (multiplier) => {
      const speed = Math.max(1, Math.min(4, multiplier));
      speedRef.current = speed;
      setState((prev) => ({ ...prev, speedMultiplier: speed }));

      // If simulation is actively running, immediately reschedule interval with new speed!
      if (simulationRef.current && farmRef.current && missionIdRef.current) {
        clearInterval(simulationRef.current);
        const delay = getSpeedDelay(speed);
        const currentFarm = farmRef.current;
        const currentMission = missionIdRef.current;
        simulationRef.current = setInterval(() => {
          tickStep(currentFarm, currentMission);
        }, delay);
      }
    },
    [tickStep]
  );

  const setTargetParcel = useCallback(
    (farm, parcelId = 'all') => {
      const effectiveId = parcelId || 'all';
      const subParcels = farm?.subParcels || [];
      const matchedParcel = effectiveId !== 'all' ? subParcels.find((p) => p.id === effectiveId) : null;
      const targetName = matchedParcel ? matchedParcel.name : null;
      const targetCropId = matchedParcel ? matchedParcel.cropId : null;

      targetParcelNameRef.current = targetName;

      const route = farm ? generatePatrolRoute(farm, effectiveId) : [];
      routeRef.current = route;
      stepRef.current = 0;

      const firstPoint = route.length > 0 ? route[0] : null;

      setState((prev) => ({
        ...prev,
        targetParcelId: effectiveId,
        targetParcelName: targetName,
        targetParcelCropId: targetCropId,
        currentFieldId: farm?.id || prev.currentFieldId,
        operatingState: 'idle',
        missionProgress: 0,
        measurementsCount: 0,
        currentPosition: firstPoint
          ? {
              lat: firstPoint.lat,
              lng: firstPoint.lng,
              bounds: firstPoint.bounds,
              zone: firstPoint.zone,
              row: firstPoint.row,
              col: firstPoint.col,
            }
          : prev.currentPosition,
        currentZone: firstPoint ? firstPoint.zone : null,
        currentZoneData: firstPoint || null,
        patrolRoute: route,
        visitedZones: {},
        patrolTrail: firstPoint ? [[firstPoint.lat, firstPoint.lng]] : [],
        lastActivity: new Date().toISOString(),
      }));
    },
    []
  );

  const startSimulation = useCallback(
    (farm, overrideTargetId = null) => {
      if (!farm) return;

      const targetId = overrideTargetId || state.targetParcelId || 'all';
      const subParcels = farm?.subParcels || [];
      const matchedParcel = targetId !== 'all' ? subParcels.find((p) => p.id === targetId) : null;
      const targetName = matchedParcel ? matchedParcel.name : null;
      const targetCropId = matchedParcel ? matchedParcel.cropId : null;

      targetParcelNameRef.current = targetName;

      const missionId = `MISSION-${uuidv4().slice(0, 8).toUpperCase()}`;
      const route = generatePatrolRoute(farm, targetId);

      if (route.length === 0) return;

      farmRef.current = farm;
      missionIdRef.current = missionId;
      routeRef.current = route;
      stepRef.current = 0;

      updateState({
        connectionStatus: 'simulationReady',
        operatingState: 'running',
        currentFieldId: farm.id,
        currentMissionId: missionId,
        targetParcelId: targetId,
        targetParcelName: targetName,
        targetParcelCropId: targetCropId,
        missionProgress: 0,
        measurementsCount: 0,
        currentPosition: {
          lat: route[0].lat,
          lng: route[0].lng,
          bounds: route[0].bounds,
          zone: route[0].zone,
          row: route[0].row,
          col: route[0].col,
        },
        currentZone: route[0].zone,
        currentZoneData: route[0],
        visitedZones: {},
        patrolTrail: [[route[0].lat, route[0].lng]],
        patrolRoute: route,
        batteryPercent: 100,
        lastActivity: new Date().toISOString(),
      });

      storageService.addMission({
        id: missionId,
        fieldId: farm.id,
        targetParcelId: targetId,
        targetParcelName: targetName,
        targetCropId: targetCropId,
        status: 'running',
        startTime: new Date().toISOString(),
        endTime: null,
        measurementsCount: 0,
        source: 'simulation',
      });

      storageService.addActivity({
        type: 'simulationStarted',
        fieldId: farm.id,
        missionId,
        targetParcelName: targetName,
      });

      if (simulationRef.current) clearInterval(simulationRef.current);

      const delay = getSpeedDelay(speedRef.current || 1);
      simulationRef.current = setInterval(() => {
        tickStep(farm, missionId);
      }, delay);
    },
    [state.targetParcelId, updateState, tickStep]
  );

  const pauseSimulation = useCallback(() => {
    if (simulationRef.current) {
      clearInterval(simulationRef.current);
      simulationRef.current = null;
    }
    updateState({
      operatingState: 'paused',
      lastActivity: new Date().toISOString(),
    });
  }, [updateState]);

  const resumeSimulation = useCallback(
    (farm) => {
      if (!farm || state.operatingState !== 'paused') return;

      farmRef.current = farm;
      missionIdRef.current = state.currentMissionId;

      updateState({
        operatingState: 'running',
        lastActivity: new Date().toISOString(),
      });

      if (simulationRef.current) clearInterval(simulationRef.current);

      const delay = getSpeedDelay(speedRef.current || 1);
      simulationRef.current = setInterval(() => {
        tickStep(farm, state.currentMissionId);
      }, delay);
    },
    [state.operatingState, state.currentMissionId, updateState, tickStep]
  );

  const stopSimulation = useCallback(() => {
    if (simulationRef.current) {
      clearInterval(simulationRef.current);
      simulationRef.current = null;
    }
    farmRef.current = null;
    missionIdRef.current = null;
    updateState({
      operatingState: 'idle',
      missionProgress: 0,
      currentMissionId: null,
      currentPosition: null,
      currentZone: null,
      lastActivity: new Date().toISOString(),
    });

    storageService.addActivity({
      type: 'simulationStopped',
    });
  }, [updateState]);

  const resetSimulation = useCallback(() => {
    if (simulationRef.current) {
      clearInterval(simulationRef.current);
      simulationRef.current = null;
    }
    routeRef.current = [];
    stepRef.current = 0;
    setState(defaultState);
    storageService.clearMeasurements();
    storageService.saveMissions([]);
  }, []);

  return (
    <RobotContext.Provider
      value={{
        ...state,
        checkConnection,
        setTargetParcel,
        startSimulation,
        pauseSimulation,
        resumeSimulation,
        stopSimulation,
        resetSimulation,
        setSpeedMultiplier,
        getRoute: () => routeRef.current,
        getCurrentStep: () => stepRef.current,
      }}
    >
      {children}
    </RobotContext.Provider>
  );
}
