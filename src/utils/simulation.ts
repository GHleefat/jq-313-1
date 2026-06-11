import type {
  Scheme,
  SimPoint,
  SimResult,
  SimStats,
  FanSpeed,
  OutdoorCurve,
} from '@/types';

const AIR_DENSITY = 1.204; // kg/m³
const AIR_HEAT_CAPACITY = 1005; // J/(kg·K)

const FAN_SPEED_FACTOR: Record<FanSpeed, number> = {
  low: 0.7,
  medium: 1.0,
  high: 1.3,
  auto: 1.0,
};

const ORIENTATION_SOLAR_FACTOR: Record<string, number> = {
  north: 0.6,
  south: 1.2,
  east: 0.9,
  west: 1.0,
};

export function generateTypicalSummerDay(): OutdoorCurve {
  return [
    26, 25, 24, 24, 24, 25,
    27, 29, 31, 33, 34, 35,
    36, 36, 35, 34, 33, 32,
    31, 30, 29, 28, 27, 26,
  ];
}

export function generateHotSummerDay(): OutdoorCurve {
  return [
    28, 27, 26, 26, 26, 27,
    29, 31, 33, 35, 37, 38,
    39, 39, 38, 37, 36, 34,
    33, 32, 31, 30, 29, 28,
  ];
}

export function generateMildSummerDay(): OutdoorCurve {
  return [
    24, 23, 22, 22, 22, 23,
    24, 26, 28, 29, 30, 31,
    31, 31, 30, 29, 28, 27,
    26, 26, 25, 25, 24, 24,
  ];
}

function getOutdoorTempAtMinute(outdoor: OutdoorCurve, minute: number): number {
  const hourFloat = minute / 60;
  const h1 = Math.floor(hourFloat) % 24;
  const h2 = (h1 + 1) % 24;
  const t = hourFloat - Math.floor(hourFloat);
  return outdoor[h1] * (1 - t) + outdoor[h2] * t;
}

function getSolarGainFactor(minute: number, orientation: string): number {
  const hour = minute / 60;
  const solarCurve = Math.max(0, Math.sin(((hour - 6) / 12) * Math.PI));
  return solarCurve * ORIENTATION_SOLAR_FACTOR[orientation];
}

function isAcOn(
  minute: number,
  scheme: Scheme
): { on: boolean; targetTemp: number; fanSpeed: FanSpeed } | null {
  const hour = minute / 60;
  for (const period of scheme.acPeriods) {
    let { startHour, endHour } = period;
    let inPeriod = false;
    if (startHour <= endHour) {
      inPeriod = hour >= startHour && hour < endHour;
    } else {
      inPeriod = hour >= startHour || hour < endHour;
    }
    if (inPeriod) {
      return { on: true, targetTemp: period.targetTemp, fanSpeed: period.fanSpeed };
    }
  }
  return null;
}

export function runSimulation(scheme: Scheme): SimResult {
  const { room, outdoor, acSpec } = scheme;
  const volume = room.area * room.height;
  const airMass = AIR_DENSITY * volume;
  const thermalMass = airMass * AIR_HEAT_CAPACITY;

  const baseHeatTransfer = 2.5 * room.area;

  const totalMinutes = 24 * 60;
  const points: SimPoint[] = [];

  let indoorTemp = room.initialTemp;
  let totalEnergy = 0;
  let runMinutes = 0;
  let sumTemp = 0;
  let sumSqTemp = 0;
  let maxTemp = -Infinity;
  let minTemp = Infinity;

  let prevRunning = false;
  let startStopMinutes = 0;

  for (let minute = 0; minute < totalMinutes; minute++) {
    const outdoorTemp = getOutdoorTempAtMinute(outdoor, minute);
    const acState = isAcOn(minute, scheme);

    const deltaT = outdoorTemp - indoorTemp;
    const insulationFactor = 0.3 + room.insulation * 0.7;
    let heatIn = (baseHeatTransfer * deltaT) / insulationFactor;

    const solarFactor = getSolarGainFactor(minute, room.orientation);
    const solarGain = solarFactor * room.windowArea * room.area * 5;

    heatIn += solarGain;

    let acRunning = false;
    let powerDraw = 0;
    let coolingPower = 0;

    if (acState && indoorTemp > acState.targetTemp + 0.3) {
      acRunning = true;
      const fanFactor = FAN_SPEED_FACTOR[acState.fanSpeed];
      powerDraw = acSpec.ratedPower * fanFactor;
      coolingPower = acSpec.coolingPower * fanFactor;
    } else if (acState && indoorTemp < acState.targetTemp - 0.5) {
      acRunning = false;
    } else if (acState && prevRunning) {
      acRunning = true;
      const fanFactor = FAN_SPEED_FACTOR[acState.fanSpeed];
      powerDraw = acSpec.ratedPower * fanFactor;
      coolingPower = acSpec.coolingPower * fanFactor;
    }

    let adjustedPower = powerDraw;
    if (acRunning !== prevRunning && startStopMinutes < 3) {
      adjustedPower = powerDraw * 1.5;
      startStopMinutes++;
    } else if (acRunning === prevRunning) {
      startStopMinutes = 0;
    }

    const netHeat = heatIn - coolingPower;
    const deltaTemp = (netHeat * 60) / thermalMass;
    indoorTemp += deltaTemp;

    totalEnergy += adjustedPower;
    if (acRunning) runMinutes++;
    sumTemp += indoorTemp;
    sumSqTemp += indoorTemp * indoorTemp;
    maxTemp = Math.max(maxTemp, indoorTemp);
    minTemp = Math.min(minTemp, indoorTemp);

    const hours = Math.floor(minute / 60);
    const mins = minute % 60;
    const hourLabel = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;

    points.push({
      minute,
      hourLabel,
      outdoorTemp: Math.round(outdoorTemp * 10) / 10,
      indoorTemp: Math.round(indoorTemp * 10) / 10,
      acRunning,
      powerDraw: Math.round(adjustedPower),
    });

    prevRunning = acRunning;
  }

  const count = totalMinutes;
  const avgTemp = sumTemp / count;
  const variance = sumSqTemp / count - avgTemp * avgTemp;

  let comfortScore = 100;
  for (const p of points) {
    const t = p.indoorTemp;
    if (t >= 24 && t <= 26) {
    } else if (t >= 23 && t <= 27) {
      comfortScore -= 0.02;
    } else if (t >= 22 && t <= 28) {
      comfortScore -= 0.08;
    } else {
      comfortScore -= 0.3;
    }
  }
  comfortScore = Math.max(0, Math.min(100, comfortScore - Math.sqrt(Math.max(0, variance)) * 10));
  comfortScore = Math.round(Math.max(0, Math.min(100, comfortScore)));

  const totalEnergyKwh = (totalEnergy / 1000) / 60;
  const stats: SimStats = {
    totalEnergyKwh: Math.round(totalEnergyKwh * 100) / 100,
    totalCost: Math.round(totalEnergyKwh * scheme.electricityPrice * 100) / 100,
    runHours: Math.round((runMinutes / 60) * 10) / 10,
    comfortScore,
    avgIndoorTemp: Math.round(avgTemp * 10) / 10,
    tempVariance: Math.round(variance * 100) / 100,
    maxIndoorTemp: Math.round(maxTemp * 10) / 10,
    minIndoorTemp: Math.round(minTemp * 10) / 10,
  };

  return { points, stats };
}

export function downsamplePoints(points: SimPoint[], target: number): SimPoint[] {
  if (points.length <= target) return points;
  const step = Math.ceil(points.length / target);
  return points.filter((_, i) => i % step === 0);
}
