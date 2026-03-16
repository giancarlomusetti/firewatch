"use client";
import { useState, useEffect } from "react";
import * as turf from "@turf/turf";
import { Preset, IgnitionEvent } from "./types";

export interface LatencyResult {
  event: IgnitionEvent;
  firstDetectionUTC: Date | null;  // earliest satellite detection near origin
  satelliteGapMinutes: number | null;
  cameraGapMinutes: number;
  advantageMinutes: number | null;  // satellite gap − camera gap
  loading: boolean;
  error: string | null;
}

const SEARCH_RADIUS_KM = 40; // look for detections within 40km of ignition point
const cache = new Map<string, LatencyResult[]>();

function firmsToDate(acq_date: string, acq_time: string | number): Date {
  const t = String(acq_time).padStart(4, "0");
  return new Date(`${acq_date}T${t.slice(0, 2)}:${t.slice(2, 4)}:00Z`);
}

export function useDetectionLatency(preset: Preset): LatencyResult[] {
  const [results, setResults] = useState<LatencyResult[]>([]);

  useEffect(() => {
    const events = preset.ignitionEvents;
    if (!events?.length) {
      setResults([]);
      return;
    }

    const cacheKey = preset.id;
    if (cache.has(cacheKey)) {
      setResults(cache.get(cacheKey)!);
      return;
    }

    // Initialize loading state for each event
    setResults(
      events.map((ev) => ({
        event: ev,
        firstDetectionUTC: null,
        satelliteGapMinutes: null,
        cameraGapMinutes: ev.cameraMinutes,
        advantageMinutes: null,
        loading: true,
        error: null,
      }))
    );

    // Fetch first 2 days of data to catch the first satellite overpass
    const [w, s, e, n] = preset.bbox;
    const dayAfterStart = new Date(preset.startDate + "T00:00:00Z");
    dayAfterStart.setUTCDate(dayAfterStart.getUTCDate() + 1);
    const fetchDate = dayAfterStart.toISOString().slice(0, 10);

    const url = `/api/firms?source=VIIRS_SNPP_NRT&date=${fetchDate}&dayRange=2&bbox=${w},${s},${e},${n}`;

    fetch(url)
      .then((r) => r.json())
      .then((rows) => {
        if (!Array.isArray(rows)) throw new Error(rows.error ?? "Bad response");

        const computed = events.map((ev): LatencyResult => {
          const ignitionDate = new Date(ev.ignitionTimeUTC);
          const origin = turf.point([ev.lng, ev.lat]);

          // Filter to points near the ignition location and AFTER ignition
          const nearby = rows.filter((row) => {
            const pt = turf.point([Number(row.longitude), Number(row.latitude)]);
            const dist = turf.distance(origin, pt, { units: "kilometers" });
            if (dist > SEARCH_RADIUS_KM) return false;
            const detTime = firmsToDate(row.acq_date, row.acq_time);
            return detTime >= ignitionDate;
          });

          if (nearby.length === 0) {
            return {
              event: ev,
              firstDetectionUTC: null,
              satelliteGapMinutes: null,
              cameraGapMinutes: ev.cameraMinutes,
              advantageMinutes: null,
              loading: false,
              error: "No satellite detection found within 2 days near origin",
            };
          }

          // Find the earliest detection
          const earliest = nearby.reduce((best, row) => {
            const t = firmsToDate(row.acq_date, row.acq_time);
            const b = firmsToDate(best.acq_date, best.acq_time);
            return t < b ? row : best;
          });

          const firstDet = firmsToDate(earliest.acq_date, earliest.acq_time);
          const satelliteGapMinutes = Math.round(
            (firstDet.getTime() - ignitionDate.getTime()) / 60000
          );
          const advantageMinutes = satelliteGapMinutes - ev.cameraMinutes;

          return {
            event: ev,
            firstDetectionUTC: firstDet,
            satelliteGapMinutes,
            cameraGapMinutes: ev.cameraMinutes,
            advantageMinutes,
            loading: false,
            error: null,
          };
        });

        cache.set(cacheKey, computed);
        setResults(computed);
      })
      .catch((err) => {
        setResults(
          events.map((ev) => ({
            event: ev,
            firstDetectionUTC: null,
            satelliteGapMinutes: null,
            cameraGapMinutes: ev.cameraMinutes,
            advantageMinutes: null,
            loading: false,
            error: String(err),
          }))
        );
      });
  }, [preset.id]);

  return results;
}
