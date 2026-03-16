"use client";
import { useState, useCallback } from "react";
import { WatchZone, Alert, FirePoint } from "./types";
import * as turf from "@turf/turf";

const ZONE_COLORS = ["#f97316", "#ec4899", "#8b5cf6", "#06b6d4", "#22c55e"];

export function useWatchZones() {
  const [zones, setZones] = useState<WatchZone[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [drawing, setDrawing] = useState(false);
  const [draftCoords, setDraftCoords] = useState<[number, number][]>([]);

  const startDrawing = useCallback(() => {
    setDrawing(true);
    setDraftCoords([]);
  }, []);

  const addPoint = useCallback((coord: [number, number]) => {
    setDraftCoords((prev) => [...prev, coord]);
  }, []);

  const finishZone = useCallback((name: string) => {
    setDraftCoords((prev) => {
      if (prev.length < 3) return prev;
      const color = ZONE_COLORS[Math.floor(Math.random() * ZONE_COLORS.length)];
      const zone: WatchZone = {
        id: crypto.randomUUID(),
        name,
        coordinates: [...prev, prev[0]], // close polygon
        color,
      };
      setZones((z) => [...z, zone]);
      setDrawing(false);
      return [];
    });
  }, []);

  const cancelDrawing = useCallback(() => {
    setDrawing(false);
    setDraftCoords([]);
  }, []);

  const removeZone = useCallback((id: string) => {
    setZones((z) => z.filter((zone) => zone.id !== id));
    setAlerts((a) => a.filter((alert) => alert.zoneId !== id));
  }, []);

  const checkAlerts = useCallback((fires: FirePoint[]) => {
    setZones((currentZones) => {
      const newAlerts: Alert[] = [];
      for (const zone of currentZones) {
        const polygon = turf.polygon([zone.coordinates.map((c) => [c[0], c[1]])]);
        for (const fire of fires) {
          const pt = turf.point([fire.longitude, fire.latitude]);
          if (turf.booleanPointInPolygon(pt, polygon)) {
            newAlerts.push({
              id: `${zone.id}-${fire.latitude}-${fire.longitude}-${fire.acq_date}`,
              zoneId: zone.id,
              zoneName: zone.name,
              firePoint: fire,
              triggeredAt: `${fire.acq_date} ${fire.acq_time ?? ""}`.trim(),
            });
          }
        }
      }
      setAlerts((prev) => {
        const existingIds = new Set(prev.map((a) => a.id));
        const fresh = newAlerts.filter((a) => !existingIds.has(a.id));
        return fresh.length ? [...prev, ...fresh] : prev;
      });
      return currentZones;
    });
  }, []);

  const clearAlerts = useCallback(() => setAlerts([]), []);

  return {
    zones,
    alerts,
    drawing,
    draftCoords,
    startDrawing,
    addPoint,
    finishZone,
    cancelDrawing,
    removeZone,
    checkAlerts,
    clearAlerts,
  };
}
