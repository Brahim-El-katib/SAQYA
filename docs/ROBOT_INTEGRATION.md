# SAQYA Robot Integration Guide & Architecture

## 1. Overview

SAQYA is engineered to interface with autonomous agricultural rovers that perform in-situ soil moisture scanning.
In Phase 01, hardware-dependent services communicate through a **simulation provider** (`MockRobotProvider` / simulation adapter inside `RobotContext.jsx`). This allows the full user experience, telemetry visualization, mission lifecycle, and soil moisture mapping to be developed and tested before physical deployment.

## 2. Architecture & Service Abstraction

```
+-----------------------------------------------------------+
|                       React UI Layer                      |
|   (Dashboard, MyField, MyRobot, Notifications, Settings)  |
+-----------------------------------------------------------+
                              |
                              v
+-----------------------------------------------------------+
|                   Robot Context / Service                 |
|             (RobotContext.jsx / robotService)             |
+-----------------------------------------------------------+
           |                                     |
           v (Phase 01)                          v (Future Hardware)
+------------------------+             +--------------------+
|  MockRobotProvider     |             |  RealRobotProvider |
|  (In-browser simulation|             |  (REST / WebSocket |
|   with route & sensors)|             |   / MQTT Bridge)   |
+------------------------+             +--------------------+
```

## 3. Communication Contracts

### A. Telemetry Contract (Robot -> SAQYA)

```json
{
  "robotId": "SAQYA-ROBOT-01",
  "missionId": "MISSION-001",
  "status": "scanning", // "idle" | "moving" | "scanning" | "charging" | "error"
  "batteryPercent": 82,
  "charging": false,
  "position": {
    "x": 1.5,
    "y": 2.0
  },
  "coordinates": {
    "latitude": 30.389745,
    "longitude": -9.463552
  },
  "soilMoisturePercent": 24,
  "soilMoistureStatus": "low", // "sufficient" | "moderate" | "low" | "excess"
  "timestamp": "2026-11-06T10:30:00Z",
  "source": "real" // "real" | "simulation"
}
```

### B. Mission Command Contract (SAQYA -> Robot)

```json
{
  "command": "start_mission",
  "missionId": "MISSION-001",
  "fieldId": "CMC-FIELD-01",
  "boundary": {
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
  "pathPattern": "serpentine", // "serpentine" | "perimeter" | "grid"
  "scanIntervalMeters": 0.5,
  "action": "scan_soil"
}
```

## 4. Local Coordinates vs. GPS Geographical Coordinates

- **Local Coordinates (x, y)**: Represent relative movement within the bounded field frame (in meters from the field origin).
- **Geographical Coordinates (lat, lng)**: Represent absolute WGS84 GPS positions.
- **Coordinate Transformation Layer**: The robot firmware or backend gateway converts local coordinates into GPS coordinates using the reference field polygon anchor points.
- The web UI strictly requires valid GPS coordinates for map plotting and never plots `null` coordinates.

## 5. Security & Hardware Safety Guidelines

1. **Safety Isolation**: Motor control, obstacle avoidance, lidar collision prevention, and physical emergency stop (E-stop) reside strictly on the rover's low-level microcontroller (e.g. ROS2 / RTOS / ESP32).
2. **Credential Safety**: Never store MQTT broker credentials or privileged hardware tokens in front-end browser code.
3. **Backend Middleware**: Real hardware connects to an authentication-protected IoT Gateway (e.g., AWS IoT Core, EMQX, or a dedicated FastAPI/NodeJS microservice). The React UI connects to this gateway via secure WebSockets (`wss://`) or authenticated SSE/REST endpoints.

## 6. Migration Steps: From Simulation to Physical Rover

To connect physical hardware without modifying page components:
1. Implement `RealRobotProvider.js` adhering to the same interface as `RobotContext.jsx`:
   - `checkConnection()`
   - `startSimulation()` / `startMission(field)`
   - `pauseMission()`
   - `stopMission()`
   - `onTelemetryUpdate(callback)`
2. Switch the provider instance in `AppProviders.jsx`.
3. Set the `source` field in telemetry to `"real"`. The UI will automatically display the green `Real` source badge instead of `Simulation`.
