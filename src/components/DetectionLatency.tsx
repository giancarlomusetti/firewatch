"use client";
import { LatencyResult } from "@/lib/useDetectionLatency";

interface Props {
  results: LatencyResult[];
}

function formatLocalTime(date: Date, tz: string): string {
  return date.toLocaleString("en-US", {
    timeZone: tz,
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function formatGap(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export default function DetectionLatency({ results }: Props) {
  if (!results.length) return null;

  return (
    <div className="border-t border-gray-800 p-3 space-y-3">
      <div className="flex items-center gap-1.5">
        <span className="text-xs font-semibold text-gray-300 uppercase tracking-wide">
          Detection Latency
        </span>
        <span
          className="text-[10px] text-gray-500 border border-gray-700 rounded px-1 cursor-help"
          title="Compares time from ignition to first satellite detection vs. estimated camera-based detection. Ignition times sourced from official incident reports."
        >
          ?
        </span>
      </div>

      {results.map((r) => (
        <div key={r.event.name} className="bg-gray-900 rounded-lg p-3 space-y-2.5">
          <div className="text-xs font-medium text-gray-200">{r.event.name}</div>

          {r.loading ? (
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span className="w-3 h-3 border border-orange-500 border-t-transparent rounded-full animate-spin inline-block" />
              Computing satellite latency…
            </div>
          ) : r.error ? (
            <p className="text-xs text-gray-500 italic">{r.error}</p>
          ) : (
            <>
              {/* Ignition row */}
              <div className="flex items-start gap-2">
                <span className="text-base leading-none mt-0.5">🔥</span>
                <div>
                  <div className="text-[11px] text-gray-400 font-medium">Ignition</div>
                  <div className="text-xs text-gray-300">
                    {formatLocalTime(
                      new Date(r.event.ignitionTimeUTC),
                      r.event.timezone
                    )}
                  </div>
                  <div className="text-[10px] text-gray-600 mt-0.5">
                    Source: {r.event.source}
                  </div>
                </div>
              </div>

              {/* Camera row */}
              <div className="flex items-start gap-2">
                <span className="text-base leading-none mt-0.5">📷</span>
                <div>
                  <div className="text-[11px] text-green-400 font-medium">
                    Camera detection (est.)
                  </div>
                  <div className="text-xs text-green-300">
                    ~{formatGap(r.cameraGapMinutes)} after ignition
                  </div>
                  <div className="text-[10px] text-gray-600 mt-0.5">
                    Based on Pano AI camera response data
                  </div>
                </div>
              </div>

              {/* Satellite row */}
              <div className="flex items-start gap-2">
                <span className="text-base leading-none mt-0.5">🛰️</span>
                <div>
                  <div className="text-[11px] text-orange-400 font-medium">
                    Satellite first detected
                  </div>
                  <div className="text-xs text-orange-300">
                    {r.firstDetectionUTC
                      ? formatLocalTime(r.firstDetectionUTC, r.event.timezone)
                      : "—"}
                  </div>
                  {r.satelliteGapMinutes !== null && (
                    <div className="text-[10px] text-gray-500 mt-0.5">
                      +{formatGap(r.satelliteGapMinutes)} after ignition · NASA FIRMS VIIRS
                    </div>
                  )}
                </div>
              </div>

              {/* Advantage callout */}
              {r.advantageMinutes !== null && r.advantageMinutes > 0 && (
                <div className="bg-orange-950/50 border border-orange-800/50 rounded-md px-3 py-2 flex items-center gap-2">
                  <span className="text-orange-400 text-sm">⚡</span>
                  <div>
                    <div className="text-xs font-semibold text-orange-300">
                      {formatGap(r.advantageMinutes)} earlier detection
                    </div>
                    <div className="text-[10px] text-orange-500/80">
                      Camera vs. satellite for this event
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      ))}
    </div>
  );
}
