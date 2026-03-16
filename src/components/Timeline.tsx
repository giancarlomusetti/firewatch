"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { format, addDays, differenceInDays, parseISO } from "date-fns";

interface Props {
  startDate: string;   // YYYY-MM-DD
  endDate: string;     // YYYY-MM-DD
  currentDate: string; // YYYY-MM-DD
  onChange: (date: string) => void;
  loading: boolean;
}

export default function Timeline({ startDate, endDate, currentDate, onChange, loading }: Props) {
  const [playing, setPlaying] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const totalDays = differenceInDays(parseISO(endDate), parseISO(startDate));
  const currentIdx = differenceInDays(parseISO(currentDate), parseISO(startDate));

  const advance = useCallback(() => {
    const next = differenceInDays(parseISO(currentDate), parseISO(startDate)) + 1;
    if (next > totalDays) {
      setPlaying(false);
      return;
    }
    onChange(format(addDays(parseISO(startDate), next), "yyyy-MM-dd"));
  }, [currentDate, startDate, endDate, totalDays, onChange]);

  useEffect(() => {
    if (playing && !loading) {
      intervalRef.current = setInterval(advance, 800);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [playing, loading, advance]);

  const handleSlider = (e: React.ChangeEvent<HTMLInputElement>) => {
    const idx = Number(e.target.value);
    onChange(format(addDays(parseISO(startDate), idx), "yyyy-MM-dd"));
  };

  return (
    <div className="bg-gray-900/95 border border-gray-700 rounded-xl p-4 backdrop-blur-sm">
      <div className="flex items-center gap-3 mb-3">
        <button
          onClick={() => setPlaying((p) => !p)}
          className="w-9 h-9 rounded-full bg-orange-500 hover:bg-orange-400 flex items-center justify-center text-white transition-colors"
          title={playing ? "Pause" : "Play"}
        >
          {playing ? (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg className="w-4 h-4 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>

        <div className="flex-1">
          <input
            type="range"
            min={0}
            max={totalDays}
            value={currentIdx}
            onChange={handleSlider}
            className="w-full accent-orange-500 cursor-pointer"
          />
        </div>

        <div className="text-sm font-mono text-orange-400 min-w-[6rem] text-right">
          {format(parseISO(currentDate), "MMM d, yyyy")}
        </div>

        {loading && (
          <div className="w-4 h-4 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
        )}
      </div>

      <div className="flex justify-between text-xs text-gray-500">
        <span>{format(parseISO(startDate), "MMM d")}</span>
        <span className="text-gray-400">Drag or press play to replay fire spread</span>
        <span>{format(parseISO(endDate), "MMM d")}</span>
      </div>
    </div>
  );
}
