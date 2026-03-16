# FireWatch — Wildfire Intelligence Dashboard

> Real-time and historical wildfire detection powered by NASA satellite data, built to explore the detection latency gap that systems like Pano AI are designed to close.

**Live demo:** https://firewatch-pano.vercel.app

---

## What It Does

FireWatch visualizes NASA FIRMS satellite fire detections on an interactive map, letting you replay how major wildfires spread day by day. It also computes a **Detection Latency** comparison for each event: using real satellite timestamp data from FIRMS alongside official incident report ignition times, it shows exactly how many hours elapsed before a satellite detected a fire — and contrasts that with the ~5 minute window a ground-based camera system can achieve.

---

## Features

- **Historical fire replay** — step through the LA Fires (Jan 2025), Maui Lahaina fire (Aug 2023), and Canada wildfires (Jun 2023) day by day with a timeline scrubber and play/pause
- **Live global view** — real-time detections from the last 24 hours worldwide (NASA VIIRS SNPP, updated every ~12 hours)
- **Heatmap + dot visualization** — heatmap at regional zoom, individual 375m-resolution fire dots at street level, colored by brightness temperature
- **Watch zones** — draw a custom polygon on the map; the app alerts when satellite detections enter it, illustrating how a geofenced alerting workflow would function
- **Detection Latency panel** — for each historical event, computes the actual satellite first-detection timestamp from FIRMS data and compares it to the known ignition time, quantifying the detection gap

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router), TypeScript |
| Styling | Tailwind CSS |
| Map | Mapbox GL JS via react-map-gl v8 |
| Geospatial | @turf/turf (point-in-polygon, distance) |
| Fire data | NASA FIRMS API (VIIRS SNPP) |
| Deployment | Vercel |

---

## Local Setup

**1. Get API keys (both free)**

- **Mapbox token** — https://account.mapbox.com → copy your default public token
- **NASA FIRMS MAP key** — https://firms.modaps.eosdis.nasa.gov/api/ → click "Get MAP Key"

**2. Configure environment**

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```
NEXT_PUBLIC_MAPBOX_TOKEN=pk.eyJ1...
FIRMS_MAP_KEY=your_firms_key
```

**3. Run**

```bash
npm install
npm run dev -- -p 3747
```

Open http://localhost:3747

---

## Data Sources & Methodology

**Fire detections**
NASA FIRMS VIIRS SNPP satellite data at 375m resolution. Live view uses the NRT (near real-time) feed; historical presets use the Standard Processing archive, which is the authoritative version after quality control.

**Detection Latency calculation**
- *Satellite detection time*: computed from real FIRMS data — the earliest `acq_date` + `acq_time` timestamp from any detection within 40km of the known ignition point, on or after the ignition time
- *Ignition time*: hardcoded from official incident reports (CAL FIRE, Pasadena Fire Department, FEMA after-action reports) — source cited in `src/lib/presets.ts`
- *Camera detection estimate*: ~5 minutes, based on Pano AI's published response benchmarks. This is modeled, not measured — the app is transparent about this distinction

**QA method**
Fire cluster locations were validated against the [NASA FIRMS Map Viewer](https://firms.modaps.eosdis.nasa.gov/map/) using the same date and source settings.

---

## Project Structure

```
src/
├── app/
│   ├── api/firms/route.ts     # NASA FIRMS proxy (hides API key, handles NRT vs archive)
│   └── page.tsx               # Main page, state orchestration
├── components/
│   ├── FireMap.tsx            # Mapbox map with heatmap + circle layers
│   ├── Sidebar.tsx            # Preset selector, watch zones, alerts tabs
│   ├── Timeline.tsx           # Date scrubber with play/pause
│   └── DetectionLatency.tsx   # Satellite vs camera detection comparison panel
└── lib/
    ├── types.ts               # FirePoint, WatchZone, Alert, Preset, IgnitionEvent
    ├── presets.ts             # Hardcoded events with ignition data + citations
    ├── useFirms.ts            # Fetches + caches FIRMS data per date/bbox
    ├── useWatchZones.ts       # Zone drawing, point-in-polygon alert logic
    └── useDetectionLatency.ts # Computes satellite latency from FIRMS timestamps
```
