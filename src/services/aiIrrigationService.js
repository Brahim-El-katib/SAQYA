// ==========================================================================
// SAQYA — AI Smart Irrigation Calculation Engine (Hydro-Agronomic AI)
// Combines micro-parcel crops, real-time soil moisture & weather (rain/heat/ET0)
// ==========================================================================

import { getCropInfo } from '../data/cropsCatalogue';

/**
 * Calculates smart irrigation dosage for a single parcel/zone
 *
 * @param {Object} params
 * @param {Object} params.zone - Parcel geometry & coordinates (label, x, y, z, areaM2)
 * @param {string|Object} params.crop - Crop identifier (e.g. 'tomato', 'cucumber') or crop object
 * @param {number} params.currentMoisture - Measured moisture percentage (0-100)
 * @param {Object} params.weather - Weather conditions { tempMax, precipitationSum, precipitationProbability, et0 }
 * @param {string} [params.soilType='loam'] - Soil texture ('sandy', 'clay', 'loam')
 * @returns {Object} AI Irrigation recommendation & reasoning
 */
export function calculateParcelIrrigation({
  zone,
  crop: cropInput,
  currentMoisture = 35,
  weather = {},
  soilType = 'loam',
}) {
  const crop = typeof cropInput === 'string' ? getCropInfo(cropInput) : (cropInput || getCropInfo('tomato'));

  // Weather parameters with realistic Moroccan agricultural defaults
  const tempMax = weather.tempMax ?? 28;
  const precipSum = weather.precipitationSum ?? 0;
  const precipProb = weather.precipitationProbability ?? 10;
  const et0 = weather.et0 ?? 4.2;

  // Rain assessment ("إلا كانت الشتا")
  const isHeavyRainForecast = precipProb >= 65 || precipSum >= 5.0;
  const isModerateRainForecast = precipProb >= 40 || precipSum >= 2.0;

  // Soil texture drainage factor
  let soilFactor = 1.0;
  if (soilType === 'sandy') soilFactor = 0.85; // Faster infiltration, lower retention
  if (soilType === 'clay') soilFactor = 1.15; // Higher water holding capacity

  // Climate stress factor (Chergui / heatwave & ET0)
  let climateFactor = 1.0;
  if (tempMax >= 35) climateFactor += 0.25;
  else if (tempMax >= 31) climateFactor += 0.15;
  if (et0 >= 5.5) climateFactor += 0.15;

  let recommendedLitersPerM2 = 0;
  let recommendedDripMinutes = 0;
  let status = 'optimal'; // 'urgent' | 'needed' | 'optimal' | 'excess' | 'rain_delay'
  let rainImpact = 'none'; // 'none' | 'reduced' | 'cancelled'
  let waterSavedLiters = 0;
  let reasonAr = '';
  let reasonFr = '';
  let reasonEn = '';

  const zoneArea = zone?.areaM2 || 1;
  const baselineDosage = 4.0; // Typical scheduled irrigation dosage (4 L/m²)

  // CASE 1: Rain is coming! (الأمطار قادمة)
  if (isHeavyRainForecast) {
    status = 'rain_delay';
    rainImpact = 'cancelled';
    recommendedLitersPerM2 = 0;
    recommendedDripMinutes = 0;
    waterSavedLiters = Math.round(baselineDosage * zoneArea);

    reasonAr = `توفير المياه: يُتوقع هطول أمطار (احتمال ${precipProb}٪ / كمية مقدرة ${precipSum} مم). قام الذكاء الاصطناعي بتعليق الري بالكامل لتفادي تعفن جذور ${crop.nameAr} واستغلال مياه الأمطار طبيعياً.`;
    reasonFr = `Économie d'eau : Pluies imminentes (${precipProb}% de probabilité / ${precipSum} mm). L'IA a suspendu l'arrosage pour protéger les racines de ${crop.nameFr} et valoriser l'eau de pluie.`;
    reasonEn = `Water Conservation: Rain expected (${precipProb}% chance / ${precipSum} mm). AI suspended irrigation to protect ${crop.nameEn || 'crop'} roots and leverage natural rainwater.`;
  }
  // CASE 2: High moisture already (التربة مشبعة برطوبة مفرطة)
  else if (currentMoisture >= crop.maxMoisture) {
    status = 'excess';
    recommendedLitersPerM2 = 0;
    recommendedDripMinutes = 0;
    waterSavedLiters = Math.round(baselineDosage * zoneArea);

    reasonAr = `الرطوبة الحالية مرتفعة (${currentMoisture}٪) وتتجاوز السعة الحقلية لمحصول ${crop.nameAr} (${crop.maxMoisture}٪). تم إيقاف الري لحماية الجذور من الاختناق ومنع انتشار الأمراض الفطرية.`;
    reasonFr = `Humidité élevée (${currentMoisture}%) supérieure à la capacité au champ de ${crop.nameFr} (${crop.maxMoisture}%). Arrosage coupé pour éviter l'asphyxie racinaire.`;
    reasonEn = `High soil moisture (${currentMoisture}%) above field capacity for ${crop.nameEn || 'crop'} (${crop.maxMoisture}%). Irrigation shut off to prevent root asphyxia.`;
  }
  // CASE 3: Soil Moisture is deficient (التربة في حاجة إلى الري)
  else if (currentMoisture < crop.minMoisture) {
    const moistureDeficit = (crop.minMoisture + 3) - currentMoisture;
    let baseDose = moistureDeficit * 0.22 * crop.kc * soilFactor * climateFactor;

    // If light/moderate rain is forecast, reduce dosage
    if (isModerateRainForecast) {
      baseDose *= 0.45;
      rainImpact = 'reduced';
    }

    recommendedLitersPerM2 = Math.max(1.0, Math.round(baseDose * 10) / 10);
    const dripperRatePerHour = 4.0; // standard 4 L/h dripper emitter
    recommendedDripMinutes = Math.round((recommendedLitersPerM2 / dripperRatePerHour) * 60);

    status = currentMoisture < 25 ? 'urgent' : 'needed';

    if (rainImpact === 'reduced') {
      reasonAr = `الرطوبة (${currentMoisture}٪) أقل من حاجة ${crop.nameAr} (${crop.minMoisture}٪). مع توقع أمطار خفيفة (${precipProb}٪)، خفّض الذكاء الاصطناعي الجرعة إلى ${recommendedLitersPerM2} لتر/م² (${recommendedDripMinutes} دقيقة بالتنقيط) لتحقيق التوازن وتوفير المياه.`;
      reasonFr = `Humidité (${currentMoisture}%) inférieure au seuil de ${crop.nameFr} (${crop.minMoisture}%). Avec des averses modérées (${precipProb}%), l'IA réduit la dose à ${recommendedLitersPerM2} L/m² (${recommendedDripMinutes} min).`;
      reasonEn = `Moisture (${currentMoisture}%) below ${crop.nameEn || 'crop'} requirement (${crop.minMoisture}%). With light rain forecast (${precipProb}%), AI reduced target dose to ${recommendedLitersPerM2} L/m² (${recommendedDripMinutes} min drip).`;
    } else {
      const heatNote = tempMax >= 32 ? `ومع حرارة ${tempMax}°C مرتفعة،` : '';
      reasonAr = `الرطوبة (${currentMoisture}٪) منخفضة عن عتبة ${crop.nameAr} (${crop.minMoisture}٪). في ظل غياب الأمطار ${heatNote} يوصي الذكاء الاصطناعي بري ${recommendedLitersPerM2} لتر/م² لمدة ${recommendedDripMinutes} دقيقة بالري الموضعي بالتنقيط.`;
      reasonFr = `Humidité (${currentMoisture}%) sous le seuil critique de ${crop.nameFr} (${crop.minMoisture}%). Sans précipitations et à ${tempMax}°C, l'IA préconise ${recommendedLitersPerM2} L/m² pendant ${recommendedDripMinutes} min.`;
      reasonEn = `Moisture (${currentMoisture}%) below threshold for ${crop.nameEn || 'crop'} (${crop.minMoisture}%). Without rain and at ${tempMax}°C, AI recommends applying ${recommendedLitersPerM2} L/m² for ${recommendedDripMinutes} min via localized drip irrigation.`;
    }
  }
  // CASE 4: Optimal moisture (الرطوبة مثالية)
  else {
    status = 'optimal';
    recommendedLitersPerM2 = 0;
    recommendedDripMinutes = 0;
    waterSavedLiters = Math.round(baselineDosage * zoneArea);

    reasonAr = `رطوبة التربة ممتازة (${currentMoisture}٪) وضمن النطاق المثالي لمحصول ${crop.nameAr} (${crop.minMoisture}٪ - ${crop.maxMoisture}٪). لا حاجة للري في الوقت الراهن، مما يوفر مياه الضيعة.`;
    reasonFr = `Humidité optimale (${currentMoisture}%) parfaitement adaptée aux besoins de ${crop.nameFr} (${crop.minMoisture}% - ${crop.maxMoisture}%). Aucun arrosage nécessaire.`;
    reasonEn = `Optimal soil moisture (${currentMoisture}%) within target range for ${crop.nameEn || 'crop'} (${crop.minMoisture}% - ${crop.maxMoisture}%). No irrigation needed at this time.`;
  }

  const totalParcelLiters = Math.round(recommendedLitersPerM2 * zoneArea * 10) / 10;

  return {
    zoneId: zone?.id,
    zoneLabel: zone?.label || 'A1',
    zoneCoordinates: {
      x: zone?.x ?? 0.5,
      y: zone?.y ?? 0.5,
      z: zone?.z ?? 125.4,
      lat: zone?.center?.[0],
      lng: zone?.center?.[1],
    },
    crop,
    currentMoisture,
    status,
    rainImpact,
    recommendedLitersPerM2,
    totalParcelLiters,
    recommendedDripMinutes,
    waterSavedLiters,
    reasonAr,
    reasonFr,
    reasonEn,
    weatherContext: {
      tempMax,
      precipSum,
      precipProb,
      et0,
    },
  };
}

/**
 * Calculates a complete field-wide AI irrigation plan for all parcels
 */
export function calculateFieldIrrigationPlan(farm, zones = [], measurements = [], weather = {}, cropsMap = {}) {
  const measurementMap = {};
  measurements.forEach((m) => {
    if (m.zone) measurementMap[m.zone] = m.moisturePercent;
  });

  const parcelRecommendations = zones.map((z) => {
    // Determine assigned crop for this sector
    const cropId = cropsMap[z.label] || cropsMap[`row_${z.row}`] || farm?.cropType || 'tomato';
    const moisture = measurementMap[z.label] ?? 38;

    return calculateParcelIrrigation({
      zone: z,
      crop: cropId,
      currentMoisture: moisture,
      weather,
      soilType: farm?.soilType || 'loam',
    });
  });

  // Aggregated analytics
  const totalWaterRecommendedLiters = parcelRecommendations.reduce(
    (sum, p) => sum + p.totalParcelLiters,
    0
  );
  const totalWaterSavedLiters = parcelRecommendations.reduce(
    (sum, p) => sum + p.waterSavedLiters,
    0
  );

  const urgentCount = parcelRecommendations.filter((p) => p.status === 'urgent').length;
  const neededCount = parcelRecommendations.filter((p) => p.status === 'needed').length;
  const rainDelayedCount = parcelRecommendations.filter((p) => p.status === 'rain_delay').length;
  const optimalCount = parcelRecommendations.filter((p) => p.status === 'optimal').length;

  const baselineFieldWater = zones.reduce((sum, z) => sum + 4.0 * (z.areaM2 || 1), 0);
  const waterSavingsPercent = baselineFieldWater > 0
    ? Math.max(0, Math.round(((baselineFieldWater - totalWaterRecommendedLiters) / baselineFieldWater) * 100))
    : 0;

  return {
    parcels: parcelRecommendations,
    totalWaterRecommendedLiters: Math.round(totalWaterRecommendedLiters * 10) / 10,
    totalWaterSavedLiters: Math.round(totalWaterSavedLiters * 10) / 10,
    waterSavingsPercent,
    summary: {
      totalParcels: zones.length,
      urgentCount,
      neededCount,
      rainDelayedCount,
      optimalCount,
    },
  };
}
