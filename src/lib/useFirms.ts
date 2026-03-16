"use client";
import { useState, useEffect, useRef } from "react";
import { FirePoint } from "./types";

interface FetchParams {
  bbox: [number, number, number, number];
  date: string; // YYYY-MM-DD
}

const cache = new Map<string, FirePoint[]>();

export function useFirms(params: FetchParams | null) {
  const [data, setData] = useState<FirePoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!params) return;
    const key = `${params.bbox.join(",")}_${params.date}`;
    if (cache.has(key)) {
      setData(cache.get(key)!);
      return;
    }

    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    setLoading(true);
    setError(null);

    const bboxStr = params.bbox.join(",");
    const url = `/api/firms?source=VIIRS_SNPP_NRT&date=${params.date}&dayRange=1&bbox=${bboxStr}`;

    fetch(url, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((json) => {
        if (Array.isArray(json)) {
          cache.set(key, json as FirePoint[]);
          setData(json as FirePoint[]);
        } else {
          setError(json.error ?? "Unknown error");
        }
      })
      .catch((e) => {
        if (e.name !== "AbortError") setError(String(e));
      })
      .finally(() => setLoading(false));

    return () => ctrl.abort();
  }, [params?.bbox.join(","), params?.date]);

  return { data, loading, error };
}
