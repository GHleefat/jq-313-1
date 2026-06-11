export type Orientation = 'north' | 'south' | 'east' | 'west';

export type FanSpeed = 'low' | 'medium' | 'high' | 'auto';

export interface RoomParams {
  area: number;
  height: number;
  initialTemp: number;
  insulation: number;
  orientation: Orientation;
  windowArea: number;
}

export type OutdoorCurve = number[];

export interface AcPeriod {
  id: string;
  startHour: number;
  endHour: number;
  targetTemp: number;
  fanSpeed: FanSpeed;
}

export interface AcSpec {
  coolingPower: number;
  ratedPower: number;
  cop: number;
}

export interface Scheme {
  id: string;
  name: string;
  room: RoomParams;
  outdoor: OutdoorCurve;
  acPeriods: AcPeriod[];
  acSpec: AcSpec;
  electricityPrice: number;
}

export interface SimPoint {
  minute: number;
  hourLabel: string;
  outdoorTemp: number;
  indoorTemp: number;
  acRunning: boolean;
  powerDraw: number;
}

export interface SimStats {
  totalEnergyKwh: number;
  totalCost: number;
  runHours: number;
  comfortScore: number;
  avgIndoorTemp: number;
  tempVariance: number;
  maxIndoorTemp: number;
  minIndoorTemp: number;
}

export interface SimResult {
  points: SimPoint[];
  stats: SimStats;
}
