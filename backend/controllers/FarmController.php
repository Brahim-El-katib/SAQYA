<?php
// ============================================================================
// SAQYA App 1 — Farm & Land Controller (إدارة الضيعة ورسم الأرض)
// Parcel Boundaries, Area Calculations, Soil & Hydrological Setup
// ============================================================================

require_once dirname(__DIR__) . '/config/database.php';
require_once dirname(__DIR__) . '/config/cors.php';
require_once dirname(__DIR__) . '/middleware/auth.php';

class FarmController {
    /**
     * Get Farmer's Active Farm & Land Setup
     */
    public static function getFarm(array $user): void {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("
            SELECT * FROM farms
            WHERE user_id = ?
            ORDER BY created_at ASC
            LIMIT 1
        ");
        $stmt->execute([$user['id']]);
        $farm = $stmt->fetch();

        if (!$farm) {
            // Auto-create a base farm if none exists
            $farmId = generateId('farm');
            $stmtInit = $pdo->prepare("
                INSERT INTO farms (id, user_id, name, province, crop_type, total_area_ha, total_area_sqm)
                VALUES (?, ?, ?, ?, 'محصول متنوع', 1.0, 10000.0)
            ");
            $stmtInit->execute([$farmId, $user['id'], $user['farm_name'] ?: 'ضيعتي الفلاحية', $user['province'] ?: 'سوس ماسة']);

            $stmt->execute([$user['id']]);
            $farm = $stmt->fetch();
        }

        // Decode GeoJSON if present
        if (!empty($farm['boundaries_geojson'])) {
            $farm['boundaries'] = json_decode($farm['boundaries_geojson'], true);
        }
        if (!empty($farm['water_sources'])) {
            $farm['waterSources'] = json_decode($farm['water_sources'], true);
        }

        jsonResponse($farm);
    }

    /**
     * Save / Update Farm Boundaries & Agronomic Configuration
     */
    public static function saveFarm(array $user, array $data): void {
        $pdo = Database::getConnection();

        // Check if farm exists
        $stmt = $pdo->prepare("SELECT id FROM farms WHERE user_id = ? LIMIT 1");
        $stmt->execute([$user['id']]);
        $existing = $stmt->fetch();

        $name = trim($data['name'] ?? $user['farm_name'] ?? 'ضيعتي الفلاحية');
        $province = trim($data['province'] ?? $user['province'] ?? 'المغرب');
        $cropType = trim($data['cropType'] ?? $data['crop_type'] ?? 'زراعة مسقية');
        $areaHa = floatval($data['totalAreaHa'] ?? $data['total_area_ha'] ?? 1.0);
        $areaSqm = floatval($data['totalAreaSqm'] ?? $data['total_area_sqm'] ?? ($areaHa * 10000));
        $soilType = trim($data['soilType'] ?? $data['soil_type'] ?? 'clay_loam');
        $irrigationType = trim($data['irrigationType'] ?? $data['irrigation_type'] ?? 'drip');
        $centerLat = floatval($data['centerLat'] ?? $data['center_lat'] ?? 30.4278);
        $centerLng = floatval($data['centerLng'] ?? $data['center_lng'] ?? -8.8778);

        $boundariesJson = null;
        if (!empty($data['boundaries'])) {
            $boundariesJson = is_string($data['boundaries']) ? $data['boundaries'] : json_encode($data['boundaries']);
        } elseif (!empty($data['boundaries_geojson'])) {
            $boundariesJson = is_string($data['boundaries_geojson']) ? $data['boundaries_geojson'] : json_encode($data['boundaries_geojson']);
        }

        $waterSourcesJson = null;
        if (!empty($data['waterSources'])) {
            $waterSourcesJson = is_string($data['waterSources']) ? $data['waterSources'] : json_encode($data['waterSources']);
        }

        if ($existing) {
            $farmId = $existing['id'];
            $stmtUpdate = $pdo->prepare("
                UPDATE farms
                SET name = ?, province = ?, crop_type = ?, total_area_ha = ?, total_area_sqm = ?,
                    soil_type = ?, irrigation_type = ?, boundaries_geojson = ?, water_sources = ?,
                    center_lat = ?, center_lng = ?, updated_at = CURRENT_TIMESTAMP
                WHERE id = ?
            ");
            $stmtUpdate->execute([
                $name, $province, $cropType, $areaHa, $areaSqm,
                $soilType, $irrigationType, $boundariesJson, $waterSourcesJson,
                $centerLat, $centerLng, $farmId
            ]);
        } else {
            $farmId = generateId('farm');
            $stmtInsert = $pdo->prepare("
                INSERT INTO farms (id, user_id, name, province, crop_type, total_area_ha, total_area_sqm, soil_type, irrigation_type, boundaries_geojson, water_sources, center_lat, center_lng)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ");
            $stmtInsert->execute([
                $farmId, $user['id'], $name, $province, $cropType, $areaHa, $areaSqm,
                $soilType, $irrigationType, $boundariesJson, $waterSourcesJson,
                $centerLat, $centerLng
            ]);
        }

        jsonResponse([
            'id' => $farmId,
            'name' => $name,
            'province' => $province,
            'crop_type' => $cropType,
            'total_area_ha' => $areaHa,
            'total_area_sqm' => $areaSqm,
            'soil_type' => $soilType,
            'irrigation_type' => $irrigationType,
            'center_lat' => $centerLat,
            'center_lng' => $centerLng,
        ], 'تم حفظ معطيات ورسم الأرض بنجاح! 🌾');
    }
}
