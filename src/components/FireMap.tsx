"use client";
import { useRef, useCallback, useEffect } from "react";
import Map, { Layer, Source, MapMouseEvent, MapRef } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import { FirePoint, WatchZone } from "@/lib/types";

interface Props {
  fires: FirePoint[];
  zones: WatchZone[];
  draftCoords: [number, number][];
  drawing: boolean;
  onMapClick: (coord: [number, number]) => void;
  mapRef: React.RefObject<MapRef | null>;
  initialCenter: [number, number];
  initialZoom: number;
}

export default function FireMap({
  fires,
  zones,
  draftCoords,
  drawing,
  onMapClick,
  mapRef,
  initialCenter,
  initialZoom,
}: Props) {
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

  const handleClick = useCallback(
    (e: MapMouseEvent) => {
      if (drawing) {
        onMapClick([e.lngLat.lng, e.lngLat.lat]);
      }
    },
    [drawing, onMapClick]
  );

  // GeoJSON for fire points
  const fireGeoJSON: GeoJSON.FeatureCollection = {
    type: "FeatureCollection",
    features: fires.map((f) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: [f.longitude, f.latitude] },
      properties: {
        brightness: f.brightness,
        frp: f.frp,
        confidence: f.confidence,
        acq_date: f.acq_date,
      },
    })),
  };

  // GeoJSON for watch zones
  const zonesGeoJSON: GeoJSON.FeatureCollection = {
    type: "FeatureCollection",
    features: zones.map((z) => ({
      type: "Feature",
      geometry: {
        type: "Polygon",
        coordinates: [z.coordinates.map((c) => [c[0], c[1]])],
      },
      properties: { id: z.id, name: z.name, color: z.color },
    })),
  };

  // GeoJSON for in-progress draft zone
  const draftGeoJSON: GeoJSON.FeatureCollection = {
    type: "FeatureCollection",
    features:
      draftCoords.length >= 2
        ? [
            {
              type: "Feature",
              geometry: {
                type: "LineString",
                coordinates: draftCoords.map((c) => [c[0], c[1]]),
              },
              properties: {},
            },
          ]
        : [],
  };

  return (
    <Map
      ref={mapRef}
      mapboxAccessToken={token}
      mapStyle="mapbox://styles/mapbox/dark-v11"
      initialViewState={{
        longitude: initialCenter[0],
        latitude: initialCenter[1],
        zoom: initialZoom,
      }}
      onClick={handleClick}
      cursor={drawing ? "crosshair" : "grab"}
      projection="mercator"
      style={{ width: "100%", height: "100%" }}
    >
      {/* Watch zones fill */}
      <Source id="zones" type="geojson" data={zonesGeoJSON}>
        <Layer
          id="zones-fill"
          type="fill"
          paint={{
            "fill-color": ["get", "color"],
            "fill-opacity": 0.15,
          }}
        />
        <Layer
          id="zones-outline"
          type="line"
          paint={{
            "line-color": ["get", "color"],
            "line-width": 2,
            "line-dasharray": [2, 1],
          }}
        />
      </Source>

      {/* Draft zone line */}
      <Source id="draft" type="geojson" data={draftGeoJSON}>
        <Layer
          id="draft-line"
          type="line"
          paint={{
            "line-color": "#facc15",
            "line-width": 2,
            "line-dasharray": [2, 2],
          }}
        />
      </Source>

      {/* Fire heatmap for dense views */}
      <Source id="fires" type="geojson" data={fireGeoJSON}>
        <Layer
          id="fires-heat"
          type="heatmap"
          maxzoom={12}
          paint={{
            "heatmap-weight": [
              "interpolate",
              ["linear"],
              ["coalesce", ["get", "frp"], 10],
              0, 0.1,
              100, 1,
            ],
            "heatmap-intensity": ["interpolate", ["linear"], ["zoom"], 0, 1, 12, 4],
            "heatmap-color": [
              "interpolate",
              ["linear"],
              ["heatmap-density"],
              0, "rgba(0,0,0,0)",
              0.2, "#fed976",
              0.4, "#fd8d3c",
              0.6, "#f03b20",
              1, "#bd0026",
            ],
            "heatmap-radius": ["interpolate", ["linear"], ["zoom"], 0, 4, 12, 25],
            "heatmap-opacity": [
              "interpolate", ["linear"], ["zoom"],
              10, 0.9,
              12, 0.3,
            ],
          }}
        />

        {/* Individual dots at higher zoom */}
        <Layer
          id="fires-point"
          type="circle"
          minzoom={10}
          paint={{
            "circle-radius": [
              "interpolate",
              ["linear"],
              ["coalesce", ["get", "frp"], 10],
              0, 3,
              200, 14,
            ],
            "circle-color": [
              "interpolate",
              ["linear"],
              ["coalesce", ["get", "brightness"], 350],
              300, "#fed976",
              350, "#fd8d3c",
              380, "#f03b20",
              420, "#bd0026",
            ],
            "circle-opacity": 0.9,
            "circle-stroke-width": 1,
            "circle-stroke-color": "rgba(255,255,255,0.3)",
          }}
        />
      </Source>
    </Map>
  );
}
