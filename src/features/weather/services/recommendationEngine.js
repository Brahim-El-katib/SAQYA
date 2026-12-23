/**
 * Weather-based agricultural recommendation engine.
 * Generates transparent, rule-based recommendations
 * that distinguish weather-based advice from sensor-based advice.
 */

export function generateRecommendations(weatherData, measurements, farm, t) {
  const recommendations = [];

  if (!weatherData && (!measurements || measurements.length === 0)) {
    return recommendations;
  }

  const now = new Date();
  const hasRecentMeasurements = measurements && measurements.length > 0;

  // Check measurement age
  let measurementAge = null;
  let latestMeasurement = null;
  if (hasRecentMeasurements) {
    latestMeasurement = measurements.reduce((a, b) =>
      new Date(a.timestamp) > new Date(b.timestamp) ? a : b
    );
    measurementAge = (now - new Date(latestMeasurement.timestamp)) / (1000 * 60 * 60 * 24); // days
  }

  // Find low moisture points
  const lowMoisturePoints = measurements
    ? measurements.filter((m) => m.moistureStatus === 'low')
    : [];
  const hasLowMoisture = lowMoisturePoints.length > 0;

  // Weather-based checks
  if (weatherData) {
    const today = weatherData.daily?.[0];
    const tomorrow = weatherData.daily?.[1];

    // High temperature + low moisture
    if (today && today.tempMax > 35 && hasLowMoisture) {
      recommendations.push({
        id: 'high-temp-low-moisture',
        type: 'warning',
        source: 'both',
        sourceLabel: t('recommendations.basedOnBoth'),
        message: t('recommendations.highTempLowMoisture'),
        priority: 1,
      });
    }

    // Rain expected
    const rainExpected =
      (tomorrow && tomorrow.precipitationProbability > 50) ||
      (today && today.precipitationProbability > 60);
    if (rainExpected) {
      recommendations.push({
        id: 'rain-expected',
        type: 'info',
        source: 'weather',
        sourceLabel: t('recommendations.basedOnWeather'),
        message: t('recommendations.rainExpected'),
        priority: 2,
      });
    }

    // High evapotranspiration
    if (today && today.evapotranspiration > 6 && hasLowMoisture) {
      recommendations.push({
        id: 'high-et-low-moisture',
        type: 'warning',
        source: 'both',
        sourceLabel: t('recommendations.basedOnBoth'),
        message: t('recommendations.highTempLowMoisture'),
        priority: 1,
      });
    }
  }

  // Sensor-based checks
  if (hasLowMoisture && !recommendations.some((r) => r.id === 'high-temp-low-moisture')) {
    recommendations.push({
      id: 'low-moisture-detected',
      type: 'warning',
      source: 'sensor',
      sourceLabel: t('recommendations.basedOnSensor'),
      message: t('recommendations.lowMoistureDetected'),
      priority: 2,
    });
  }

  // No recent reading
  if (!hasRecentMeasurements) {
    recommendations.push({
      id: 'no-recent-reading',
      type: 'info',
      source: 'none',
      sourceLabel: t('recommendations.dataMissing'),
      message: t('recommendations.noRecentReading'),
      priority: 3,
    });
  } else if (measurementAge > 7) {
    recommendations.push({
      id: 'old-inspection',
      type: 'info',
      source: 'sensor',
      sourceLabel: t('recommendations.basedOnSensor'),
      message: t('recommendations.oldInspection'),
      priority: 3,
    });
  }

  // Sort by priority
  recommendations.sort((a, b) => a.priority - b.priority);

  // Return max 3
  return recommendations.slice(0, 3);
}

export function classifyMoisture(percent) {
  if (percent >= 60) return 'excess';
  if (percent >= 40) return 'sufficient';
  if (percent >= 25) return 'moderate';
  return 'low';
}

export function getMoistureColor(status) {
  switch (status) {
    case 'sufficient':
      return '#6D9976';
    case 'moderate':
      return '#D9A441';
    case 'low':
      return '#C96755';
    case 'excess':
      return '#69A8B7';
    default:
      return '#B0B8B3';
  }
}

export function getMoistureLabel(status, t) {
  switch (status) {
    case 'sufficient':
      return t('field.moisture.sufficient');
    case 'moderate':
      return t('field.moisture.moderate');
    case 'low':
      return t('field.moisture.low');
    case 'excess':
      return t('field.moisture.excess');
    default:
      return t('field.moisture.notInspected');
  }
}
