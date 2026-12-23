// ==========================================================================
// SAQYA — Field Geometry & Agricultural Parcel Modeling Service
// Geodesic calculations, zones subdivision, and Morocco geospatial search
// ==========================================================================

import * as turf from '@turf/turf';

// Earth radius & meters-to-degrees geodesic constants
const METERS_PER_DEGREE_LAT = 111320;

export const MOROCCO_DEFAULT_CENTER = {
  lat: 31.7917,
  lng: -7.0926, // Center of Morocco
  zoom: 6,
};

/**
 * Converts meters to latitude degrees delta
 */
export function dLat(meters) {
  return meters / METERS_PER_DEGREE_LAT;
}

/**
 * Converts meters to longitude degrees delta at a specific latitude
 */
export function dLng(meters, lat) {
  const rad = (lat * Math.PI) / 180;
  return meters / (METERS_PER_DEGREE_LAT * Math.cos(rad));
}

/**
 * Generates agricultural zone alphanumeric label (A1, A2... B1, B2...)
 */
export function zoneLabel(row, col) {
  const letter = String.fromCharCode(65 + (row % 26));
  return `${letter}${col + 1}`;
}

/**
 * Computes bounding rectangle [ [south, west], [north, east] ] for the entire field
 */
export function getFieldBounds(centerLat, centerLng, widthM, heightM) {
  const halfH = heightM / 2;
  const halfW = widthM / 2;

  const north = centerLat + dLat(halfH);
  const south = centerLat - dLat(halfH);
  const east = centerLng + dLng(halfW, centerLat);
  const west = centerLng - dLng(halfW, centerLat);

  return [
    [south, west],
    [north, east],
  ];
}

/**
 * Computes bounding rectangle [ [south, west], [north, east] ] for a specific row and column
 */
export function getZoneBounds(centerLat, centerLng, widthM, heightM, nRows, nCols, row, col) {
  const halfH = heightM / 2;
  const halfW = widthM / 2;

  const north = centerLat + dLat(halfH);
  const west = centerLng - dLng(halfW, centerLat);

  const cellH = heightM / nRows;
  const cellW = widthM / nCols;

  const zoneNorth = north - dLat(row * cellH);
  const zoneSouth = north - dLat((row + 1) * cellH);
  const zoneWest = west + dLng(col * cellW, centerLat);
  const zoneEast = west + dLng((col + 1) * cellW, centerLat);

  return [
    [zoneSouth, zoneWest],
    [zoneNorth, zoneEast],
  ];
}

/**
 * Generates an array of all zones with their bounds, center, and labels
 * Includes exact (X, Y, Z) coordinates and parcel crop assignment
 */
export function generateZoneList(
  centerLat,
  centerLng,
  widthM,
  heightM,
  nRows,
  nCols,
  baseElevationZ = 125.4,
  cropsMap = {}
) {
  const zones = [];
  const cellH = heightM / nRows;
  const cellW = widthM / nCols;

  // Realistic crop rotation in Moroccan market gardening:
  // Row 0: مطيشة (طماطم), Row 1: خيار, Row 2: فلفل حلو, Row 3: بطاطس, Row 4: بصل, Row 5: نعناع
  const defaultRowCrops = ['tomato', 'cucumber', 'pepper', 'potato', 'onion', 'mint'];

  for (let r = 0; r < nRows; r++) {
    for (let c = 0; c < nCols; c++) {
      const bounds = getZoneBounds(centerLat, centerLng, widthM, heightM, nRows, nCols, r, c);
      const zoneCenter = [
        (bounds[0][0] + bounds[1][0]) / 2,
        (bounds[0][1] + bounds[1][1]) / 2,
      ];

      // Relative coordinates (X, Y) in meters from South-West origin
      const x = Math.round((c + 0.5) * cellW * 100) / 100;
      const y = Math.round((nRows - 1 - r + 0.5) * cellH * 100) / 100;

      // Z: Topographic elevation above sea level in meters (with natural slope for irrigation drainage)
      const z = Math.round((baseElevationZ + (r * 0.12 - c * 0.08)) * 100) / 100;

      const label = zoneLabel(r, c);
      const assignedCrop =
        cropsMap[label] ||
        cropsMap[`row_${r}`] ||
        defaultRowCrops[r % defaultRowCrops.length] ||
        'tomato';

      zones.push({
        id: `${r}_${c}`,
        row: r,
        col: c,
        label,
        bounds,
        center: zoneCenter,
        widthM: cellW,
        heightM: cellH,
        areaM2: cellW * cellH,
        x,
        y,
        z,
        cropId: assignedCrop,
      });
    }
  }

  return zones;
}

/**
 * Locates the exact zone matching (X, Y) relative coordinates or label
 */
export function findZoneByCoordinates(zones, targetX, targetY, _targetZ = null) {
  if (!zones || zones.length === 0) return null;

  // If targetX is a string matching a label (e.g. "B2" or "A1")
  if (typeof targetX === 'string') {
    const clean = targetX.trim().toUpperCase();
    const found = zones.find((z) => z.label.toUpperCase() === clean);
    if (found) return found;
  }

  const numX = parseFloat(targetX);
  const numY = parseFloat(targetY);

  if (isNaN(numX) || isNaN(numY)) return null;

  // Find zone enclosing (numX, numY)
  for (const z of zones) {
    const halfW = z.widthM / 2;
    const halfH = z.heightM / 2;
    if (
      numX >= z.x - halfW - 0.01 &&
      numX <= z.x + halfW + 0.01 &&
      numY >= z.y - halfH - 0.01 &&
      numY <= z.y + halfH + 0.01
    ) {
      return z;
    }
  }

  // Fallback: closest zone by Euclidean distance
  let closest = zones[0];
  let minDistance = Infinity;

  zones.forEach((z) => {
    const dist = Math.hypot(z.x - numX, z.y - numY);
    if (dist < minDistance) {
      minDistance = dist;
      closest = z;
    }
  });

  return closest;
}

/**
 * Converts parametric parcel parameters into a standard GeoJSON Polygon Feature
 */
export function generateGridGeoJSON(centerLat, centerLng, widthM, heightM) {
  const halfH = heightM / 2;
  const halfW = widthM / 2;

  const north = centerLat + dLat(halfH);
  const south = centerLat - dLat(halfH);
  const east = centerLng + dLng(halfW, centerLat);
  const west = centerLng - dLng(halfW, centerLat);

  // Closed polygon coordinates in GeoJSON format: [lng, lat]
  const coordinates = [
    [
      [west, south],
      [east, south],
      [east, north],
      [west, north],
      [west, south],
    ],
  ];

  return {
    type: 'Feature',
    geometry: {
      type: 'Polygon',
      coordinates,
    },
    properties: {
      center: [centerLat, centerLng],
      widthM,
      heightM,
      calculatedArea: widthM * heightM,
      perimeterM: 2 * (widthM + heightM),
    },
  };
}

/**
 * Searches Morocco location via OpenStreetMap Nominatim API
 */
export async function searchMoroccoLocation(query, lang = 'ar') {
  if (!query || !query.trim()) return [];

  const cleanQuery = query.trim();
  const searchUrl = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=ma&limit=5&accept-language=${lang}&q=${encodeURIComponent(
    cleanQuery
  )}`;

  try {
    const res = await fetch(searchUrl, {
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!res.ok) return [];
    const data = await res.json();

    return data.map((item) => ({
      name: item.display_name,
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon),
      type: item.type,
      importance: item.importance,
    }));
  } catch (err) {
    console.warn('Geocoding search warning:', err);
    return [];
  }
}

/**
 * Formats a human-readable agricultural sector description
 * e.g. "القطاع A1 (المربع الأول - يمين)" or "Secteur A1 (1ère parcelle - droite)"
 */
export function formatSectorDesc(row, col, nRows = 3, nCols = 3, zone = null, lang = 'ar') {
  const isAr = (lang || 'ar').startsWith('ar');
  const zLabel = zone || zoneLabel(row, col);

  if (isAr) {
    let colDesc = '';
    if (nCols === 1) {
      colDesc = 'الوسط';
    } else if (col === 0) {
      colDesc = 'أول مربع على اليمين';
    } else if (col === nCols - 1) {
      colDesc = 'آخر مربع على اليسار';
    } else {
      colDesc = `مربع ${col + 1} (وسط)`;
    }

    let rowDesc = '';
    if (nRows === 1) {
      rowDesc = 'الصف الرئيسي';
    } else if (row === 0) {
      rowDesc = 'الصف الأول';
    } else if (row === nRows - 1) {
      rowDesc = 'الصف الأخير';
    } else {
      rowDesc = `الصف ${row + 1}`;
    }

    return `القطاع ${zLabel} (${rowDesc} - ${colDesc})`;
  } else {
    let colDesc = '';
    if (nCols === 1) {
      colDesc = 'centre';
    } else if (col === 0) {
      colDesc = '1ère parcelle à droite';
    } else if (col === nCols - 1) {
      colDesc = 'dernière parcelle à gauche';
    } else {
      colDesc = `parcelle ${col + 1} (centre)`;
    }

    let rowDesc = '';
    if (nRows === 1) {
      rowDesc = 'Rangée unique';
    } else if (row === 0) {
      rowDesc = '1ère rangée';
    } else if (row === nRows - 1) {
      rowDesc = 'Dernière rangée';
    } else {
      rowDesc = `Rangée ${row + 1}`;
    }

    return `Secteur ${zLabel} (${rowDesc} - ${colDesc})`;
  }
}

/**
 * Returns a human-friendly sector name for a measurement object
 */
export function getSectorFriendlyName(m, farm, lang = 'ar') {
  const isAr = (lang || 'ar').startsWith('ar');

  if (isAr && m?.zoneDesc) return m.zoneDesc;
  if (!isAr && m?.zoneDescFr) return m.zoneDescFr;

  const nRows = farm?.grid?.n_rows || 3;
  const nCols = farm?.grid?.n_cols || 3;

  if (m?.zone) {
    const row = m.zoneRow ?? Math.max(0, m.zone.charCodeAt(0) - 65);
    const col = m.zoneCol ?? Math.max(0, parseInt(m.zone.slice(1), 10) - 1);
    return formatSectorDesc(row, col, nRows, nCols, m.zone, lang);
  }

  if (m?.position?.x !== undefined && m?.position?.y !== undefined) {
    const col = Math.min(nCols - 1, Math.max(0, Math.floor(m.position.x)));
    const row = Math.min(nRows - 1, Math.max(0, Math.floor(m.position.y)));
    const letter = String.fromCharCode(65 + row);
    const zLabel = `${letter}${col + 1}`;
    return formatSectorDesc(row, col, nRows, nCols, zLabel, lang);
  }

  return isAr ? `القطاع ${m?.id || '1'}` : `Secteur ${m?.id || '1'}`;
}

/**
 * Generates an ordered serpentine (Boustrophedon) patrol route across field parcel squares
 * or targeted specifically to a selected sub-parcel (أرض صغيرة / حوض زراعي)
 */
export function generatePatrolRoute(farm, targetParcelId = null) {
  if (!farm) return [];

  // If a specific sub-parcel is targeted (e.g. potato parcel, tomato parcel...)
  const subParcels = farm.subParcels || [];
  const targetParcel =
    targetParcelId && targetParcelId !== 'all'
      ? subParcels.find((p) => p.id === targetParcelId)
      : null;

  if (targetParcel) {
    return generateSubParcelPatrolRoute(farm, targetParcel);
  }

  // Case 1: Parametric Grid exists (Full field inspection)
  if (farm.grid && farm.grid.n_rows && farm.grid.n_cols) {
    const { lat, lng, width_m, height_m, n_rows, n_cols } = farm.grid;
    const zones = generateZoneList(lat, lng, width_m, height_m, n_rows, n_cols, farm.baseElevationZ || 125.4, farm.cropsMap || {});
    const zoneMap = {};
    zones.forEach((z) => {
      zoneMap[`${z.row}_${z.col}`] = z;
    });

    const route = [];
    for (let r = 0; r < n_rows; r++) {
      const isEven = r % 2 === 0;
      for (let i = 0; i < n_cols; i++) {
        const c = isEven ? i : n_cols - 1 - i;
        const z = zoneMap[`${r}_${c}`];
        if (z) {
          route.push({
            step: route.length,
            lat: z.center[0],
            lng: z.center[1],
            bounds: z.bounds,
            zone: z.label,
            row: r,
            col: c,
            nRows: n_rows,
            nCols: n_cols,
            widthM: z.widthM,
            heightM: z.heightM,
            areaM2: z.areaM2,
            x: z.x,
            y: z.y,
            z: z.z,
            cropId: z.cropId,
            sectorDescAr: formatSectorDesc(r, c, n_rows, n_cols, z.label, 'ar'),
            sectorDescFr: formatSectorDesc(r, c, n_rows, n_cols, z.label, 'fr'),
          });
        }
      }
    }
    return route;
  }

  // Case 2: Boundary Polygon without explicit grid
  if (farm.boundary?.geometry?.coordinates?.[0]) {
    const coords = farm.boundary.geometry.coordinates[0];
    const lats = coords.map((c) => c[1]);
    const lngs = coords.map((c) => c[0]);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);

    const rows = 3;
    const cols = 3;
    const latStep = (maxLat - minLat) / rows;
    const lngStep = (maxLng - minLng) / cols;
    const route = [];

    for (let r = 0; r < rows; r++) {
      const isEven = r % 2 === 0;
      for (let i = 0; i < cols; i++) {
        const c = isEven ? i : cols - 1 - i;
        const s = minLat + r * latStep;
        const n = minLat + (r + 1) * latStep;
        const w = minLng + c * lngStep;
        const e = minLng + (c + 1) * lngStep;
        const letter = String.fromCharCode(65 + r);
        const zLabel = `${letter}${c + 1}`;

        route.push({
          step: route.length,
          lat: (s + n) / 2,
          lng: (w + e) / 2,
          bounds: [
            [s, w],
            [n, e],
          ],
          zone: zLabel,
          row: r,
          col: c,
          nRows: rows,
          nCols: cols,
          widthM: 1,
          heightM: 1,
          areaM2: 1,
          sectorDescAr: formatSectorDesc(r, c, rows, cols, zLabel, 'ar'),
          sectorDescFr: formatSectorDesc(r, c, rows, cols, zLabel, 'fr'),
        });
      }
    }
    return route;
  }

  return [];
}

/**
 * Generates an ordered patrol route strictly inside a chosen sub-parcel
 */
export function generateSubParcelPatrolRoute(farm, targetParcel) {
  if (!targetParcel) return [];

  // A. If the parcel was created with specific grid zone labels (e.g. ['A1', 'A2'])
  if (targetParcel.zoneLabels && targetParcel.zoneLabels.length > 0 && farm.grid) {
    const { lat, lng, width_m, height_m, n_rows, n_cols } = farm.grid;
    const allZones = generateZoneList(lat, lng, width_m, height_m, n_rows, n_cols, farm.baseElevationZ || 125.4);
    const parcelZones = allZones.filter((z) => targetParcel.zoneLabels.includes(z.label));

    if (parcelZones.length > 0) {
      // Sort in serpentine order
      parcelZones.sort((a, b) => {
        if (a.row !== b.row) return a.row - b.row;
        return a.row % 2 === 0 ? a.col - b.col : b.col - a.col;
      });

      return parcelZones.map((z, idx) => ({
        step: idx,
        lat: z.center[0],
        lng: z.center[1],
        bounds: z.bounds,
        zone: `${targetParcel.name} (${z.label})`,
        row: z.row,
        col: z.col,
        widthM: z.widthM,
        heightM: z.heightM,
        areaM2: z.areaM2,
        x: z.x,
        y: z.y,
        z: z.z,
        cropId: targetParcel.cropId || z.cropId,
        parcelId: targetParcel.id,
        parcelName: targetParcel.name,
        sectorDescAr: `${targetParcel.name} - ${z.label}`,
        sectorDescFr: `${targetParcel.name} - ${z.label}`,
      }));
    }
  }

  // B. If sub-parcel has a polygon
  if (targetParcel.polygon && targetParcel.polygon.length >= 3) {
    // 1. First check if any full farm grid zones lie inside this sub-parcel polygon
    if (farm.grid) {
      const { lat, lng, width_m, height_m, n_rows, n_cols } = farm.grid;
      const allZones = generateZoneList(lat, lng, width_m, height_m, n_rows, n_cols, farm.baseElevationZ || 125.4);

      const polyPoints = targetParcel.polygon.map((p) => [p[1], p[0]]); // [lng, lat]
      polyPoints.push(polyPoints[0]);
      let turfPoly = null;
      try {
        turfPoly = turf.polygon([polyPoints]);
      } catch (e) {
        console.warn('Turf polygon creation fallback:', e);
      }

      if (turfPoly) {
        const insideZones = allZones.filter((z) => {
          try {
            return turf.booleanPointInPolygon(turf.point([z.center[1], z.center[0]]), turfPoly);
          } catch {
            return false;
          }
        });

        if (insideZones.length > 0) {
          insideZones.sort((a, b) => {
            if (a.row !== b.row) return a.row - b.row;
            return a.row % 2 === 0 ? a.col - b.col : b.col - a.col;
          });

          return insideZones.map((z, idx) => ({
            step: idx,
            lat: z.center[0],
            lng: z.center[1],
            bounds: z.bounds,
            zone: `${targetParcel.name} (${z.label})`,
            row: z.row,
            col: z.col,
            widthM: z.widthM,
            heightM: z.heightM,
            areaM2: z.areaM2,
            x: z.x,
            y: z.y,
            z: z.z,
            cropId: targetParcel.cropId || z.cropId,
            parcelId: targetParcel.id,
            parcelName: targetParcel.name,
            sectorDescAr: `${targetParcel.name} - ${z.label}`,
            sectorDescFr: `${targetParcel.name} - ${z.label}`,
          }));
        }
      }
    }

    // 2. Generate a dedicated micro-patrol grid strictly within the sub-parcel's bounding box
    const lats = targetParcel.polygon.map((p) => p[0]);
    const lngs = targetParcel.polygon.map((p) => p[1]);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);

    const rows = 2;
    const cols = 3;
    const latStep = (maxLat - minLat) / rows;
    const lngStep = (maxLng - minLng) / cols;

    const route = [];
    for (let r = 0; r < rows; r++) {
      const isEven = r % 2 === 0;
      for (let i = 0; i < cols; i++) {
        const c = isEven ? i : cols - 1 - i;
        const ptLat = minLat + (r + 0.5) * latStep;
        const ptLng = minLng + (c + 0.5) * lngStep;
        const s = minLat + r * latStep;
        const n = minLat + (r + 1) * latStep;
        const w = minLng + c * lngStep;
        const e = minLng + (c + 1) * lngStep;
        const label = `${targetParcel.name} (P${route.length + 1})`;

        route.push({
          step: route.length,
          lat: ptLat,
          lng: ptLng,
          bounds: [
            [s, w],
            [n, e],
          ],
          zone: label,
          row: r,
          col: c,
          nRows: rows,
          nCols: cols,
          widthM: Math.round(((targetParcel.areaM2 || 6) / 6) * 10) / 10,
          heightM: Math.round(((targetParcel.areaM2 || 6) / 6) * 10) / 10,
          areaM2: Math.round(((targetParcel.areaM2 || 6) / 6) * 10) / 10,
          x: Math.round(((targetParcel.x || 1) + (c - 1) * 0.4) * 10) / 10,
          y: Math.round(((targetParcel.y || 1) + (r - 0.5) * 0.4) * 10) / 10,
          z: targetParcel.z || (farm.baseElevationZ || 125.4),
          cropId: targetParcel.cropId || 'tomato',
          parcelId: targetParcel.id,
          parcelName: targetParcel.name,
          sectorDescAr: `${targetParcel.name} (مربع ${route.length + 1})`,
          sectorDescFr: `${targetParcel.name} (point ${route.length + 1})`,
        });
      }
    }
    return route;
  }

  // Fallback: single point at center
  if (targetParcel.center) {
    return [
      {
        step: 0,
        lat: targetParcel.center[0],
        lng: targetParcel.center[1],
        bounds: [
          [targetParcel.center[0] - 0.00005, targetParcel.center[1] - 0.00005],
          [targetParcel.center[0] + 0.00005, targetParcel.center[1] + 0.00005],
        ],
        zone: targetParcel.name,
        row: 0,
        col: 0,
        x: targetParcel.x || 1,
        y: targetParcel.y || 1,
        z: targetParcel.z || 125.4,
        cropId: targetParcel.cropId || 'tomato',
        parcelId: targetParcel.id,
        parcelName: targetParcel.name,
        sectorDescAr: targetParcel.name,
        sectorDescFr: targetParcel.name,
      },
    ];
  }

  return [];
}
