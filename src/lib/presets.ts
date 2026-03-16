import { Preset } from "./types";

export const PRESETS: Preset[] = [
  {
    id: "la-fires-2025",
    label: "LA Fires — Jan 2025",
    description: "Palisades & Eaton fires. Replay the spread hour by hour.",
    bbox: [-119.0, 33.8, -117.5, 34.5],
    startDate: "2025-01-07",
    endDate: "2025-01-21",
    center: [-118.4, 34.1],
    zoom: 9,
    ignitionEvents: [
      {
        name: "Palisades Fire",
        lat: 34.072,
        lng: -118.553,
        ignitionTimeUTC: "2025-01-07T18:30:00Z", // 10:30 AM PST
        timezone: "America/Los_Angeles",
        cameraMinutes: 5,
        source: "LA Times / CAL FIRE incident report",
      },
      {
        name: "Eaton Fire",
        lat: 34.187,
        lng: -118.132,
        ignitionTimeUTC: "2025-01-08T02:18:00Z", // 6:18 PM PST Jan 7
        timezone: "America/Los_Angeles",
        cameraMinutes: 5,
        source: "Pasadena Fire Dept / CAL FIRE incident report",
      },
    ],
  },
  {
    id: "maui-2023",
    label: "Maui — Aug 2023",
    description: "Lahaina wildfire, one of the deadliest US fires in a century.",
    bbox: [-156.8, 20.7, -155.9, 21.1],
    startDate: "2023-08-08",
    endDate: "2023-08-15",
    center: [-156.35, 20.88],
    zoom: 10,
    ignitionEvents: [
      {
        name: "Lahaina Fire",
        lat: 20.877,
        lng: -156.677,
        ignitionTimeUTC: "2023-08-08T21:00:00Z", // ~11:00 AM HST
        timezone: "Pacific/Honolulu",
        cameraMinutes: 5,
        source: "Hawaii Emergency Management / FEMA after-action report",
      },
    ],
  },
  {
    id: "canada-2023",
    label: "Canada Wildfires — Jun 2023",
    description: "Record-breaking fires that blanketed US cities in smoke.",
    bbox: [-80.0, 45.0, -72.0, 52.0],
    startDate: "2023-06-01",
    endDate: "2023-06-15",
    center: [-76.0, 48.5],
    zoom: 6,
    // No ignitionEvents — too many simultaneous fires to pin to a single origin
  },
  {
    id: "live",
    label: "Live — Global",
    description: "Active fire detections from the last 24 hours worldwide.",
    bbox: [-180, -90, 180, 90],
    startDate: "",
    endDate: "",
    center: [0, 20],
    zoom: 2,
  },
];
