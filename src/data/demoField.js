// CMC demonstration field coordinates
// Approximate reference point: 30.3897425, -9.4635559
// Demo field: ~3m x 3m square around this point

const CENTER_LAT = 30.3897425;
const CENTER_LNG = -9.4635559;

// Approximately 3m offset in degrees
// 1 degree latitude ≈ 111,320m; 1 degree longitude ≈ 111,320 * cos(lat) m
const LAT_OFFSET = 1.5 / 111320;
const LNG_OFFSET = 1.5 / (111320 * Math.cos((CENTER_LAT * Math.PI) / 180));

export const DEMO_CENTER = { lat: CENTER_LAT, lng: CENTER_LNG };

export const DEMO_BOUNDARY = {
  type: 'Feature',
  geometry: {
    type: 'Polygon',
    coordinates: [
      [
        [CENTER_LNG - LNG_OFFSET, CENTER_LAT - LAT_OFFSET],
        [CENTER_LNG + LNG_OFFSET, CENTER_LAT - LAT_OFFSET],
        [CENTER_LNG + LNG_OFFSET, CENTER_LAT + LAT_OFFSET],
        [CENTER_LNG - LNG_OFFSET, CENTER_LAT + LAT_OFFSET],
        [CENTER_LNG - LNG_OFFSET, CENTER_LAT - LAT_OFFSET],
      ],
    ],
  },
  properties: {},
};

const minLat = CENTER_LAT - LAT_OFFSET;
const maxLat = CENTER_LAT + LAT_OFFSET;
const minLng = CENTER_LNG - LNG_OFFSET;
const maxLng = CENTER_LNG + LNG_OFFSET;

export const DEMO_SUB_PARCELS = [
  {
    id: 'subparcel-potato-01',
    name: 'حوض البطاطس',
    nameAr: 'حوض البطاطس',
    nameFr: 'Parcelle de pommes de terre',
    nameEn: 'Potato Parcel',
    cropId: 'potato',
    areaM2: 1.4,
    x: 0.8,
    y: 0.8,
    z: 125.6,
    moisturePercent: 34,
    polygon: [
      [minLat + (maxLat - minLat) * 0.08, minLng + (maxLng - minLng) * 0.08],
      [minLat + (maxLat - minLat) * 0.08, minLng + (maxLng - minLng) * 0.46],
      [minLat + (maxLat - minLat) * 0.46, minLng + (maxLng - minLng) * 0.46],
      [minLat + (maxLat - minLat) * 0.46, minLng + (maxLng - minLng) * 0.08],
    ],
    center: [
      minLat + (maxLat - minLat) * 0.27,
      minLng + (maxLng - minLng) * 0.27,
    ],
  },
  {
    id: 'subparcel-tomato-01',
    name: 'حوض مطيشة (طماطم)',
    nameAr: 'حوض مطيشة (طماطم)',
    nameFr: 'Parcelle de tomates',
    nameEn: 'Tomato Parcel',
    cropId: 'tomato',
    areaM2: 2.8,
    x: 1.5,
    y: 2.2,
    z: 125.3,
    moisturePercent: 46,
    polygon: [
      [minLat + (maxLat - minLat) * 0.54, minLng + (maxLng - minLng) * 0.08],
      [minLat + (maxLat - minLat) * 0.54, minLng + (maxLng - minLng) * 0.92],
      [minLat + (maxLat - minLat) * 0.92, minLng + (maxLng - minLng) * 0.92],
      [minLat + (maxLat - minLat) * 0.92, minLng + (maxLng - minLng) * 0.08],
    ],
    center: [
      minLat + (maxLat - minLat) * 0.73,
      minLng + (maxLng - minLng) * 0.50,
    ],
  },
  {
    id: 'subparcel-cucumber-01',
    name: 'حوض الخيار',
    nameAr: 'حوض الخيار',
    nameFr: 'Parcelle de concombres',
    nameEn: 'Cucumber Parcel',
    cropId: 'cucumber',
    areaM2: 1.4,
    x: 2.2,
    y: 0.8,
    z: 125.5,
    moisturePercent: 24,
    polygon: [
      [minLat + (maxLat - minLat) * 0.08, minLng + (maxLng - minLng) * 0.54],
      [minLat + (maxLat - minLat) * 0.08, minLng + (maxLng - minLng) * 0.92],
      [minLat + (maxLat - minLat) * 0.46, minLng + (maxLng - minLng) * 0.92],
      [minLat + (maxLat - minLat) * 0.46, minLng + (maxLng - minLng) * 0.54],
    ],
    center: [
      minLat + (maxLat - minLat) * 0.27,
      minLng + (maxLng - minLng) * 0.73,
    ],
  },
];

export const DEMO_FARM = {
  id: 'CMC-FIELD-01',
  name: 'أرض التجربة النموذجية (الشتوكة)',
  nameAr: 'أرض التجربة النموذجية (الشتوكة)',
  nameFr: 'Champ de démonstration CMC (Chtouka)',
  nameEn: 'CMC Demo Field (Chtouka)',
  boundary: DEMO_BOUNDARY,
  areaSquareMeters: 9,
  perimeterMeters: 12,
  cropType: 'tomato',
  soilType: 'loam',
  irrigationMethod: 'drip',
  baseElevationZ: 125.4,
  subParcels: DEMO_SUB_PARCELS,
  cropsMap: {
    'A1': 'tomato',
    'A2': 'tomato',
    'A3': 'tomato',
    'B1': 'cucumber',
    'B2': 'cucumber',
    'B3': 'cucumber',
    'C1': 'pepper',
    'C2': 'pepper',
    'C3': 'pepper',
    'row_0': 'tomato',
    'row_1': 'cucumber',
    'row_2': 'pepper',
  },
  grid: {
    lat: CENTER_LAT,
    lng: CENTER_LNG,
    width_m: 3,
    height_m: 3,
    n_rows: 3,
    n_cols: 3,
    threshold: 40,
    baseElevationZ: 125.4,
  },
  source: 'demo',
  createdAt: '2026-11-06T08:00:00',
  updatedAt: '2026-11-06T08:00:00',
};

// Generate demo measurement points within the field with precise X, Y, Z and crops
function generateDemoMeasurements() {
  const measurements = [];
  const coords = DEMO_BOUNDARY.geometry.coordinates[0];
  const minLat = Math.min(...coords.map((c) => c[1]));
  const maxLat = Math.max(...coords.map((c) => c[1]));
  const minLng = Math.min(...coords.map((c) => c[0]));
  const maxLng = Math.max(...coords.map((c) => c[0]));

  const points = [
    { x: 0.5, y: 2.5, z: 125.40, row: 0, col: 0, zone: 'A1', cropId: 'tomato', cropIcon: '🍅', cropNameAr: 'مطيشة (طماطم)', cropNameFr: 'Tomates', cropNameEn: 'Tomatoes', moisture: 42, status: 'sufficient', descAr: 'القطاع A1 (مطيشة 🍅 - X:0.5m, Y:2.5m, Z:125.4m)', descFr: 'Secteur A1 (Tomates 🍅 - X:0.5m, Y:2.5m, Z:125.4m)', descEn: 'Sector A1 (Tomatoes 🍅 - X:0.5m, Y:2.5m, Z:125.4m)' },
    { x: 1.5, y: 2.5, z: 125.32, row: 0, col: 1, zone: 'A2', cropId: 'tomato', cropIcon: '🍅', cropNameAr: 'مطيشة (طماطم)', cropNameFr: 'Tomates', cropNameEn: 'Tomatoes', moisture: 35, status: 'moderate', descAr: 'القطاع A2 (مطيشة 🍅 - X:1.5m, Y:2.5m, Z:125.3m)', descFr: 'Secteur A2 (Tomates 🍅 - X:1.5m, Y:2.5m, Z:125.3m)', descEn: 'Sector A2 (Tomatoes 🍅 - X:1.5m, Y:2.5m, Z:125.3m)' },
    { x: 2.5, y: 2.5, z: 125.24, row: 0, col: 2, zone: 'A3', cropId: 'tomato', cropIcon: '🍅', cropNameAr: 'مطيشة (طماطم)', cropNameFr: 'Tomates', cropNameEn: 'Tomatoes', moisture: 28, status: 'moderate', descAr: 'القطاع A3 (مطيشة 🍅 - X:2.5m, Y:2.5m, Z:125.2m)', descFr: 'Secteur A3 (Tomates 🍅 - X:2.5m, Y:2.5m, Z:125.2m)', descEn: 'Sector A3 (Tomates 🍅 - X:2.5m, Y:2.5m, Z:125.2m)' },
    { x: 0.5, y: 1.5, z: 125.52, row: 1, col: 0, zone: 'B1', cropId: 'cucumber', cropIcon: '🥒', cropNameAr: 'خيار', cropNameFr: 'Concombres', cropNameEn: 'Cucumbers', moisture: 55, status: 'sufficient', descAr: 'القطاع B1 (خيار 🥒 - X:0.5m, Y:1.5m, Z:125.5m)', descFr: 'Secteur B1 (Concombres 🥒 - X:0.5m, Y:1.5m, Z:125.5m)', descEn: 'Sector B1 (Cucumbers 🥒 - X:0.5m, Y:1.5m, Z:125.5m)' },
    { x: 1.5, y: 1.5, z: 125.44, row: 1, col: 1, zone: 'B2', cropId: 'cucumber', cropIcon: '🥒', cropNameAr: 'خيار', cropNameFr: 'Concombres', cropNameEn: 'Cucumbers', moisture: 22, status: 'low', descAr: 'القطاع B2 (خيار 🥒 - X:1.5m, Y:1.5m, Z:125.4m)', descFr: 'Secteur B2 (Concombres 🥒 - X:1.5m, Y:1.5m, Z:125.4m)', descEn: 'Sector B2 (Cucumbers 🥒 - X:1.5m, Y:1.5m, Z:125.4m)' },
    { x: 2.5, y: 1.5, z: 125.36, row: 1, col: 2, zone: 'B3', cropId: 'cucumber', cropIcon: '🥒', cropNameAr: 'خيار', cropNameFr: 'Concombres', cropNameEn: 'Cucumbers', moisture: 45, status: 'sufficient', descAr: 'القطاع B3 (خيار 🥒 - X:2.5m, Y:1.5m, Z:125.4m)', descFr: 'Secteur B3 (Concombres 🥒 - X:2.5m, Y:1.5m, Z:125.4m)', descEn: 'Sector B3 (Cucumbers 🥒 - X:2.5m, Y:1.5m, Z:125.4m)' },
    { x: 0.5, y: 0.5, z: 125.64, row: 2, col: 0, zone: 'C1', cropId: 'pepper', cropIcon: '🫑', cropNameAr: 'فلفل حلو', cropNameFr: 'Poivrons', cropNameEn: 'Peppers', moisture: 38, status: 'moderate', descAr: 'القطاع C1 (فلفل 🫑 - X:0.5m, Y:0.5m, Z:125.6m)', descFr: 'Secteur C1 (Poivrons 🫑 - X:0.5m, Y:0.5m, Z:125.6m)', descEn: 'Sector C1 (Peppers 🫑 - X:0.5m, Y:0.5m, Z:125.6m)' },
    { x: 1.5, y: 0.5, z: 125.56, row: 2, col: 1, zone: 'C2', cropId: 'pepper', cropIcon: '🫑', cropNameAr: 'فلفل حلو', cropNameFr: 'Poivrons', cropNameEn: 'Peppers', moisture: 18, status: 'low', descAr: 'القطاع C2 (فلفل 🫑 - X:1.5m, Y:0.5m, Z:125.6m)', descFr: 'Secteur C2 (Poivrons 🫑 - X:1.5m, Y:0.5m, Z:125.6m)', descEn: 'Sector C2 (Peppers 🫑 - X:1.5m, Y:0.5m, Z:125.6m)' },
    { x: 2.5, y: 0.5, z: 125.48, row: 2, col: 2, zone: 'C3', cropId: 'pepper', cropIcon: '🫑', cropNameAr: 'فلفل حلو', cropNameFr: 'Poivrons', cropNameEn: 'Peppers', moisture: 62, status: 'excess', descAr: 'القطاع C3 (فلفل 🫑 - X:2.5m, Y:0.5m, Z:125.5m)', descFr: 'Secteur C3 (Poivrons 🫑 - X:2.5m, Y:0.5m, Z:125.5m)', descEn: 'Sector C3 (Peppers 🫑 - X:2.5m, Y:0.5m, Z:125.5m)' },
  ];

  points.forEach((p, i) => {
    const lat = minLat + ((2 - p.row + 0.5) / 3) * (maxLat - minLat);
    const lng = minLng + ((p.col + 0.5) / 3) * (maxLng - minLng);

    measurements.push({
      id: `DEMO-MEAS-${String(i + 1).padStart(3, '0')}`,
      fieldId: 'CMC-FIELD-01',
      missionId: 'DEMO-MISSION-001',
      zone: p.zone,
      zoneRow: p.row,
      zoneCol: p.col,
      zoneDesc: p.descAr,
      zoneDescFr: p.descFr,
      zoneDescEn: p.descEn,
      cropId: p.cropId,
      cropNameAr: p.cropNameAr,
      cropNameFr: p.cropNameFr,
      cropNameEn: p.cropNameEn,
      cropIcon: p.cropIcon,
      position: { x: p.x, y: p.y, z: p.z },
      coordinates: { latitude: lat, longitude: lng, altitude: p.z },
      moisturePercent: p.moisture,
      moistureStatus: p.status,
      timestamp: '2026-11-06T09:30:00',
      source: 'simulation',
    });
  });

  return measurements;
}

export const DEMO_MEASUREMENTS = generateDemoMeasurements();

export const DEMO_MISSION = {
  id: 'DEMO-MISSION-001',
  fieldId: 'CMC-FIELD-01',
  status: 'completed',
  startTime: '2026-11-06T09:00:00',
  endTime: '2026-11-06T09:30:00',
  measurementsCount: 9,
  source: 'simulation',
};

export function initializeDemoData(storageService) {
  const existingFarm = storageService.getFarm();
  if (!existingFarm) {
    storageService.saveFarm(DEMO_FARM);
    storageService.saveMeasurements(DEMO_MEASUREMENTS);
    storageService.saveMissions([DEMO_MISSION]);
    storageService.addActivity({ type: 'farmCreated', farmId: DEMO_FARM.id, farmName: DEMO_FARM.name });
    storageService.addActivity({ type: 'simulationCompleted', missionId: DEMO_MISSION.id });
  } else if (!existingFarm.subParcels || existingFarm.subParcels.length === 0) {
    storageService.saveFarm({
      ...existingFarm,
      subParcels: DEMO_SUB_PARCELS,
    });
  }
}
