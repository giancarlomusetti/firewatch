"use client";
import { useState, useCallback, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import { MapRef } from "react-map-gl/mapbox";
import { Preset } from "@/lib/types";
import { PRESETS } from "@/lib/presets";
import { useFirms } from "@/lib/useFirms";
import { useWatchZones } from "@/lib/useWatchZones";
import Sidebar from "@/components/Sidebar";
import Timeline from "@/components/Timeline";

// Dynamic import to avoid SSR issues with mapbox-gl
const FireMap = dynamic(() => import("@/components/FireMap"), { ssr: false });

const DEFAULT_PRESET = PRESETS[0]; // LA fires

export default function Home() {
  const mapRef = useRef<MapRef | null>(null);
  const [preset, setPreset] = useState<Preset>(DEFAULT_PRESET);
  const [currentDate, setCurrentDate] = useState(DEFAULT_PRESET.startDate);
  const [zoneName] = useState("Watch Zone");

  const isLive = preset.id === "live";
  const today = new Date().toISOString().slice(0, 10);
  const effectiveDate = isLive ? today : currentDate;

  const { data: fires, loading } = useFirms({
    bbox: preset.bbox,
    date: effectiveDate,
  });

  const {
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
  } = useWatchZones();

  // Check alerts whenever fires update
  useEffect(() => {
    if (fires.length > 0 && zones.length > 0) {
      checkAlerts(fires);
    }
  }, [fires, zones.length, checkAlerts]);

  const handleSelectPreset = useCallback(
    (p: Preset) => {
      setPreset(p);
      setCurrentDate(p.startDate || today);
      mapRef.current?.flyTo({
        center: p.center,
        zoom: p.zoom,
        duration: 1200,
      });
    },
    [today]
  );

  const handleMapClick = useCallback(
    (coord: [number, number]) => {
      if (drawing) addPoint(coord);
    },
    [drawing, addPoint]
  );

  const handleFinishDraw = useCallback(() => {
    finishZone(zoneName);
  }, [finishZone, zoneName]);

  return (
    <div className="flex h-screen bg-gray-950 overflow-hidden">
      <Sidebar
        activePreset={preset}
        onSelectPreset={handleSelectPreset}
        zones={zones}
        alerts={alerts}
        drawing={drawing}
        draftCount={draftCoords.length}
        onStartDraw={startDrawing}
        onFinishDraw={handleFinishDraw}
        onCancelDraw={cancelDrawing}
        onRemoveZone={removeZone}
        onClearAlerts={clearAlerts}
        fireCount={fires.length}
      />

      <div className="flex-1 relative">
        <FireMap
          fires={fires}
          zones={zones}
          draftCoords={draftCoords}
          drawing={drawing}
          onMapClick={handleMapClick}
          mapRef={mapRef}
          initialCenter={DEFAULT_PRESET.center}
          initialZoom={DEFAULT_PRESET.zoom}
        />

        {/* Timeline overlay — only shown for historical presets */}
        {!isLive && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[600px] max-w-[90vw] z-10">
            <Timeline
              startDate={preset.startDate}
              endDate={preset.endDate}
              currentDate={currentDate}
              onChange={setCurrentDate}
              loading={loading}
            />
          </div>
        )}

        {/* Live badge */}
        {isLive && (
          <div className="absolute top-4 left-4 flex items-center gap-2 bg-gray-900/90 border border-gray-700 rounded-full px-3 py-1.5">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            <span className="text-xs text-gray-300">Live · {today}</span>
            {loading && (
              <span className="w-3 h-3 border border-orange-500 border-t-transparent rounded-full animate-spin" />
            )}
          </div>
        )}

        {/* Drawing hint */}
        {drawing && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-yellow-900/90 border border-yellow-600 rounded-lg px-4 py-2 text-sm text-yellow-300">
            Click to add points · {draftCoords.length} point{draftCoords.length !== 1 ? "s" : ""}
            {draftCoords.length >= 3 && " · Finish in sidebar"}
          </div>
        )}

        {/* Empty state */}
        {!loading && fires.length === 0 && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-900/90 border border-gray-700 rounded-xl px-6 py-4 text-center max-w-xs">
            <div className="text-2xl mb-2">🛰️</div>
            <p className="text-sm text-gray-300">No detections for this date/region.</p>
            <p className="text-xs text-gray-500 mt-1">
              Try stepping forward a day or selecting a different event.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
