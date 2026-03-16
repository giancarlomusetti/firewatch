export interface FirePoint {
  latitude: number;
  longitude: number;
  brightness: number;   // brightness temperature (K)
  frp: number;          // fire radiative power (MW)
  confidence: string | number; // "high"/"nominal"/"low" or 0-100
  acq_date: string;     // YYYY-MM-DD
  acq_time: string;     // HHMM
  satellite: string;
  instrument: string;
  daynight: string;     // D or N
}

export interface WatchZone {
  id: string;
  name: string;
  coordinates: [number, number][]; // polygon ring
  color: string;
}

export interface Alert {
  id: string;
  zoneId: string;
  zoneName: string;
  firePoint: FirePoint;
  triggeredAt: string;
}

export interface IgnitionEvent {
  name: string;           // e.g. "Palisades Fire"
  lat: number;
  lng: number;
  ignitionTimeUTC: string; // ISO 8601 UTC — sourced from official incident reports
  timezone: string;        // IANA timezone for display, e.g. "America/Los_Angeles"
  cameraMinutes: number;   // estimated minutes for camera-based detection
  source: string;          // citation for the ignition time
}

export interface Preset {
  id: string;
  label: string;
  description: string;
  bbox: [number, number, number, number]; // west, south, east, north
  startDate: string;
  endDate: string;
  center: [number, number]; // lng, lat
  zoom: number;
  ignitionEvents?: IgnitionEvent[];
}
