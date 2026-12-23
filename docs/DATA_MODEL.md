# SAQYA Data Model Specifications

This document outlines the core data models and storage schemas utilized across the SAQYA platform.

## 1. Farm Model (`saqya_farm`)

```json
{
  "id": "CMC-FIELD-01",
  "name": "أرض التجربة",
  "boundary": {
    "type": "Feature",
    "geometry": {
      "type": "Polygon",
      "coordinates": [
        [
          [-9.463569, 30.389729],
          [-9.463539, 30.389729],
          [-9.463539, 30.389756],
          [-9.463569, 30.389756],
          [-9.463569, 30.389729]
        ]
      ]
    },
    "properties": {}
  },
  "areaSquareMeters": 9.0,
  "perimeterMeters": 12.0,
  "cropType": "wheat", // "wheat" | "barley" | "corn" | "tomato" | "olive" | "citrus" | null
  "soilType": "clay", // "clay" | "sandy" | "loam" | "silt" | null
  "irrigationMethod": "drip", // "drip" | "sprinkler" | "flood" | null
  "source": "demo", // "demo" | "real"
  "createdAt": "2026-11-06T08:00:00Z",
  "updatedAt": "2026-11-06T08:00:00Z"
}
```

## 2. Soil Measurement Model (`saqya_measurements`)

```json
{
  "id": "DEMO-MEAS-001",
  "fieldId": "CMC-FIELD-01",
  "missionId": "DEMO-MISSION-001",
  "position": {
    "x": 0.5,
    "y": 0.5
  },
  "coordinates": {
    "latitude": 30.389735,
    "longitude": -9.463562
  },
  "moisturePercent": 42,
  "moistureStatus": "sufficient", // "sufficient" (>=40%) | "moderate" (25-39%) | "low" (<25%) | "excess" (>=60%)
  "timestamp": "2026-11-06T09:30:00Z",
  "source": "simulation" // "simulation" | "real"
}
```

## 3. Mission Model (`saqya_missions`)

```json
{
  "id": "MISSION-001",
  "fieldId": "CMC-FIELD-01",
  "status": "completed", // "running" | "paused" | "completed" | "stopped"
  "startTime": "2026-11-06T09:00:00Z",
  "endTime": "2026-11-06T09:30:00Z",
  "measurementsCount": 9,
  "source": "simulation"
}
```

## 4. Robot Telemetry Model (`saqya_robot_state`)

```json
{
  "robotId": "SAQYA-ROBOT-01",
  "connectionStatus": "simulationReady", // "disconnected" | "simulationReady" | "connected"
  "operatingState": "idle", // "idle" | "running" | "paused" | "completed" | "error"
  "batteryPercent": 100,
  "charging": false,
  "currentFieldId": "CMC-FIELD-01",
  "currentMissionId": null,
  "missionProgress": 0,
  "measurementsCount": 9,
  "currentPosition": {
    "lat": 30.389735,
    "lng": -9.463562,
    "x": 0.5,
    "y": 0.5
  },
  "lastActivity": "2026-11-06T09:30:00Z",
  "source": "simulation"
}
```

## 5. Notification Model (`saqya_notifications`)

```json
{
  "id": "c1f8d4e9-1123-4567-89ab-cdef01234567",
  "category": "moisture", // "weather" | "moisture" | "robot" | "mission" | "connection"
  "title": "moistureAlert",
  "message": "lowMoistureDetected",
  "fieldId": "CMC-FIELD-01",
  "missionId": "MISSION-001",
  "read": false,
  "timestamp": "2026-11-06T09:30:00Z",
  "source": "simulation",
  "conditionKey": "moisture-alert-pt1",
  "conditionDate": "2026-11-06"
}
```
