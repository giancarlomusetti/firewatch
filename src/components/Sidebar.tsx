"use client";
import { useState } from "react";
import { Preset, WatchZone, Alert } from "@/lib/types";
import { PRESETS } from "@/lib/presets";
import { useDetectionLatency } from "@/lib/useDetectionLatency";
import DetectionLatency from "./DetectionLatency";

interface Props {
  activePreset: Preset;
  onSelectPreset: (p: Preset) => void;
  zones: WatchZone[];
  alerts: Alert[];
  drawing: boolean;
  draftCount: number;
  onStartDraw: () => void;
  onFinishDraw: () => void;
  onCancelDraw: () => void;
  onRemoveZone: (id: string) => void;
  onClearAlerts: () => void;
  fireCount: number;
}

export default function Sidebar({
  activePreset,
  onSelectPreset,
  zones,
  alerts,
  drawing,
  draftCount,
  onStartDraw,
  onFinishDraw,
  onCancelDraw,
  onRemoveZone,
  onClearAlerts,
  fireCount,
}: Props) {
  const [zoneName, setZoneName] = useState("Watch Zone");
  const [tab, setTab] = useState<"presets" | "zones" | "alerts">("presets");
  const latencyResults = useDetectionLatency(activePreset);

  return (
    <div className="flex flex-col h-full bg-gray-950 text-gray-100 w-72 shrink-0 border-r border-gray-800">
      {/* Header */}
      <div className="p-4 border-b border-gray-800">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-2xl">🔥</span>
          <h1 className="text-lg font-bold tracking-tight">FireWatch</h1>
        </div>
        <p className="text-xs text-gray-400">
          Real-time & historical wildfire intelligence
        </p>
        {fireCount > 0 && (
          <div className="mt-2 text-xs font-mono bg-orange-950/60 text-orange-400 px-2 py-1 rounded">
            {fireCount.toLocaleString()} detections on this date
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-800">
        {(["presets", "zones", "alerts"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2 text-xs capitalize transition-colors ${
              tab === t
                ? "text-orange-400 border-b-2 border-orange-400"
                : "text-gray-500 hover:text-gray-300"
            }`}
          >
            {t}
            {t === "alerts" && alerts.length > 0 && (
              <span className="ml-1 bg-red-600 text-white rounded-full px-1 text-[10px]">
                {alerts.length}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Presets tab */}
        {tab === "presets" && (
          <div className="space-y-0">
            <div className="p-3 space-y-2">
              <p className="text-xs text-gray-500 mb-3">
                Select an event to explore fire spread over time.
              </p>
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => onSelectPreset(p)}
                  className={`w-full text-left rounded-lg p-3 transition-colors border ${
                    activePreset.id === p.id
                      ? "border-orange-500 bg-orange-950/40"
                      : "border-gray-800 hover:border-gray-600 bg-gray-900/40"
                  }`}
                >
                  <div className="text-sm font-medium">{p.label}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{p.description}</div>
                </button>
              ))}
            </div>

            {/* Detection latency panel — shown when preset has ignition data */}
            {latencyResults.length > 0 && (
              <DetectionLatency results={latencyResults} />
            )}
          </div>
        )}

        {/* Watch Zones tab */}
        {tab === "zones" && (
          <div className="p-3">
            <p className="text-xs text-gray-500 mb-3">
              Draw a polygon on the map to create a watch zone. You&apos;ll see alerts
              when fire detections fall inside it.
            </p>

            {!drawing ? (
              <button
                onClick={onStartDraw}
                className="w-full py-2 px-3 bg-orange-600 hover:bg-orange-500 rounded-lg text-sm font-medium transition-colors"
              >
                + Draw Watch Zone
              </button>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-yellow-400">
                  Click on the map to add points ({draftCount} so far). Need at least 3.
                </p>
                <input
                  type="text"
                  value={zoneName}
                  onChange={(e) => setZoneName(e.target.value)}
                  placeholder="Zone name"
                  className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-orange-500"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => onFinishDraw()}
                    disabled={draftCount < 3}
                    className="flex-1 py-1.5 bg-orange-600 hover:bg-orange-500 disabled:opacity-40 rounded text-sm transition-colors"
                  >
                    Finish
                  </button>
                  <button
                    onClick={onCancelDraw}
                    className="flex-1 py-1.5 bg-gray-700 hover:bg-gray-600 rounded text-sm transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {zones.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-xs text-gray-500">Active zones</p>
                {zones.map((z) => (
                  <div
                    key={z.id}
                    className="flex items-center justify-between bg-gray-900 rounded-lg px-3 py-2"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-sm shrink-0"
                        style={{ backgroundColor: z.color }}
                      />
                      <span className="text-sm truncate">{z.name}</span>
                    </div>
                    <button
                      onClick={() => onRemoveZone(z.id)}
                      className="text-gray-500 hover:text-red-400 text-xs transition-colors ml-2"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Alerts tab */}
        {tab === "alerts" && (
          <div className="p-3">
            {alerts.length === 0 ? (
              <p className="text-xs text-gray-500">
                No alerts yet. Draw a watch zone and step through dates to see when
                fire detections enter your zone.
              </p>
            ) : (
              <>
                <div className="flex justify-between items-center mb-2">
                  <p className="text-xs text-gray-400">{alerts.length} alert(s)</p>
                  <button
                    onClick={onClearAlerts}
                    className="text-xs text-gray-500 hover:text-red-400"
                  >
                    Clear all
                  </button>
                </div>
                <div className="space-y-2">
                  {alerts.map((a) => (
                    <div
                      key={a.id}
                      className="bg-red-950/40 border border-red-900/50 rounded-lg px-3 py-2"
                    >
                      <div className="text-xs font-medium text-red-400">
                        🔴 {a.zoneName}
                      </div>
                      <div className="text-xs text-gray-400 mt-0.5">
                        {a.triggeredAt} · {a.firePoint.latitude.toFixed(3)},{" "}
                        {a.firePoint.longitude.toFixed(3)}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        FRP: {a.firePoint.frp} MW · Brightness: {a.firePoint.brightness} K
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-gray-800 text-xs text-gray-600">
        Data: NASA FIRMS (VIIRS SNPP) · Map: Mapbox
      </div>
    </div>
  );
}
