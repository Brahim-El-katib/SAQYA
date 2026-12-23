<?php
// ============================================================================
// SAQYA App 1 — Robot & IoT Telemetry Controller (روبوت سُقيا والتيليميتري)
// Real-time Rover status, battery level, volumetric soil moisture probes, missions
// ============================================================================

require_once dirname(__DIR__) . '/config/database.php';
require_once dirname(__DIR__) . '/config/cors.php';
require_once dirname(__DIR__) . '/middleware/auth.php';

class RobotController {
    /**
     * Get Robot Device Status & Telemetry Summary
     */
    public static function getStatus(array $user): void {
        $pdo = Database::getConnection();

        // Find farmer's farm
        $stmtFarm = $pdo->prepare("SELECT id, name FROM farms WHERE user_id = ? LIMIT 1");
        $stmtFarm->execute([$user['id']]);
        $farm = $stmtFarm->fetch();

        if (!$farm) {
            jsonResponse([
                'connected' => false,
                'status' => 'offline',
                'message' => 'لم يتم ربط أي ضيعة بعد.',
            ]);
        }

        // Get robot for this farm
        $stmtRob = $pdo->prepare("SELECT * FROM robot_devices WHERE farm_id = ? LIMIT 1");
        $stmtRob->execute([$farm['id']]);
        $robot = $stmtRob->fetch();

        if (!$robot) {
            // Auto-provision default virtual rover
            $robotId = generateId('rob');
            $serial = 'SQY-ROV-2026-' . rand(100, 999);
            $stmtInit = $pdo->prepare("
                INSERT INTO robot_devices (id, farm_id, serial_number, model, status, battery_pct, solar_charging)
                VALUES (?, ?, ?, 'SAQYA Rover Pro V1', 'idle', 94, 1)
            ");
            $stmtInit->execute([$robotId, $farm['id'], $serial]);
            $stmtRob->execute([$farm['id']]);
            $robot = $stmtRob->fetch();
        }

        // Get latest telemetry
        $stmtTel = $pdo->prepare("
            SELECT * FROM soil_telemetry
            WHERE farm_id = ?
            ORDER BY recorded_at DESC
            LIMIT 1
        ");
        $stmtTel->execute([$farm['id']]);
        $latestReading = $stmtTel->fetch();

        jsonResponse([
            'connected' => true,
            'robot' => $robot,
            'latestTelemetry' => $latestReading ?: [
                'moisture_pct' => 46.5,
                'status' => 'optimal',
                'soil_temp_c' => 21.0,
                'recorded_at' => date('Y-m-d H:i:s'),
            ],
        ]);
    }

    /**
     * Get Telemetry History (مستشعرات ورطوبة التربة)
     */
    public static function getTelemetry(array $user): void {
        $pdo = Database::getConnection();
        $stmtFarm = $pdo->prepare("SELECT id FROM farms WHERE user_id = ? LIMIT 1");
        $stmtFarm->execute([$user['id']]);
        $farm = $stmtFarm->fetch();

        if (!$farm) {
            jsonResponse([]);
        }

        $stmt = $pdo->prepare("
            SELECT * FROM soil_telemetry
            WHERE farm_id = ?
            ORDER BY recorded_at DESC
            LIMIT 50
        ");
        $stmt->execute([$farm['id']]);
        $readings = $stmt->fetchAll();

        jsonResponse($readings);
    }

    /**
     * Record a new soil probe telemetry reading
     */
    public static function recordTelemetry(array $user, array $data): void {
        $pdo = Database::getConnection();
        $stmtFarm = $pdo->prepare("SELECT id FROM farms WHERE user_id = ? LIMIT 1");
        $stmtFarm->execute([$user['id']]);
        $farm = $stmtFarm->fetch();

        if (!$farm) {
            jsonError('يرجى إنشاء الضيعة أولاً قبل تسجيل القياسات.');
        }

        $moisture = floatval($data['moisturePct'] ?? $data['moisture_pct'] ?? 45.0);
        $soilTemp = floatval($data['soilTempC'] ?? $data['soil_temp_c'] ?? 21.5);
        $ambientTemp = floatval($data['ambientTempC'] ?? $data['ambient_temp_c'] ?? 24.0);
        $depth = trim($data['depthLevel'] ?? $data['depth_level'] ?? 'depth_20cm');
        $label = trim($data['probeLabel'] ?? $data['probe_label'] ?? 'مستشعر يدوي');

        $status = 'optimal';
        if ($moisture < 28) {
            $status = 'urgent';
        } elseif ($moisture < 38) {
            $status = 'moderate';
        }

        $id = generateId('tel');
        $stmtInsert = $pdo->prepare("
            INSERT INTO soil_telemetry (id, farm_id, probe_label, moisture_pct, soil_temp_c, ambient_temp_c, depth_level, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ");
        $stmtInsert->execute([$id, $farm['id'], $label, $moisture, $soilTemp, $ambientTemp, $depth, $status]);

        jsonResponse([
            'id' => $id,
            'moisture_pct' => $moisture,
            'status' => $status,
            'recorded_at' => date('Y-m-d H:i:s'),
        ], 'تم تسجيل قراءة الرطوبة بنجاح.');
    }

    /**
     * Get Robot Autonomous Missions
     */
    public static function getMissions(array $user): void {
        $pdo = Database::getConnection();
        $stmtFarm = $pdo->prepare("SELECT id FROM farms WHERE user_id = ? LIMIT 1");
        $stmtFarm->execute([$user['id']]);
        $farm = $stmtFarm->fetch();

        if (!$farm) {
            jsonResponse([]);
        }

        $stmt = $pdo->prepare("
            SELECT * FROM robot_missions
            WHERE farm_id = ?
            ORDER BY created_at DESC
            LIMIT 20
        ");
        $stmt->execute([$farm['id']]);
        $missions = $stmt->fetchAll();

        jsonResponse($missions);
    }
}
