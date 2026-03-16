import { NextRequest, NextResponse } from "next/server";

// NASA FIRMS archive API
// Docs: https://firms.modaps.eosdis.nasa.gov/api/
// Returns CSV of fire detections for a given area + date range

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const source = searchParams.get("source") || "VIIRS_SNPP_NRT";
  const date = searchParams.get("date"); // YYYY-MM-DD
  const dayRange = searchParams.get("dayRange") || "1";
  // bbox: west,south,east,north
  const bbox = searchParams.get("bbox") || "-180,-90,180,90";

  const MAP_KEY = process.env.FIRMS_MAP_KEY;
  if (!MAP_KEY) {
    return NextResponse.json({ error: "FIRMS_MAP_KEY not set" }, { status: 500 });
  }

  // Use archive endpoint for historical, NRT for live
  const isHistorical = date && date < getTodayStr();
  const sourceKey = isHistorical ? toArchiveSource(source) : source;

  const url = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${MAP_KEY}/${sourceKey}/${bbox}/${dayRange}/${date ?? getTodayStr()}`;

  try {
    const res = await fetch(url, { next: { revalidate: 300 } });
    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json({ error: text }, { status: res.status });
    }
    const csv = await res.text();
    const rows = parseCSV(csv);
    return NextResponse.json(rows);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

function getTodayStr() {
  return new Date().toISOString().slice(0, 10);
}

// NRT sources use _NRT suffix; archive (standard processing) uses _SP
function toArchiveSource(source: string) {
  return source.replace("_NRT", "_SP");
}

function parseCSV(csv: string) {
  const lines = csv.trim().split("\n");
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const vals = line.split(",");
    const obj: Record<string, string | number> = {};
    headers.forEach((h, i) => {
      const v = vals[i]?.trim() ?? "";
      obj[h] = isNaN(Number(v)) || v === "" ? v : Number(v);
    });
    // VIIRS returns bright_ti4; normalize to brightness for consistent rendering
    if (obj.bright_ti4 !== undefined) obj.brightness = obj.bright_ti4;
    else if (obj.bright_ti5 !== undefined) obj.brightness = obj.bright_ti5;
    return obj;
  });
}
