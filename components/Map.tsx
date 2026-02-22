"use client";

import { useEffect, useRef, useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Tooltip,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import { MosqueWithStatus } from "@/lib/supabase";
import MosquePopup from "./MosquePopup";

// ─── Inline SVG icons — zero CDN requests, zero flicker ──────────────────────
const makeIcon = (color: string) =>
  L.divIcon({
    className: "",
    html: `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40">
      <ellipse cx="16" cy="38" rx="6" ry="2" fill="rgba(0,0,0,0.18)"/>
      <path d="M16 0 C9.4 0 4 5.4 4 12 C4 22 16 36 16 36 C16 36 28 22 28 12 C28 5.4 22.6 0 16 0Z"
        fill="${color}" stroke="white" stroke-width="2.5"/>
      <text x="16" y="16" text-anchor="middle" dominant-baseline="middle"
        font-size="13" fill="white">🕌</text>
    </svg>`,
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -42],
  });

const ICONS: Record<string, L.DivIcon> = {
  confirmed: makeIcon("#10b981"),
  uncertain:  makeIcon("#f59e0b"),
  denied:     makeIcon("#ef4444"),
  "no-data":  makeIcon("#6b7280"),
};

const getIcon = (status: string) => ICONS[status] ?? ICONS["no-data"];

// ─── Map cursor when add-mosque mode is active ────────────────────────────────
function MapClickHandler({
  addMosqueMode,
  onAddMosque,
}: {
  addMosqueMode: boolean;
  onAddMosque: (lat: number, lng: number) => void;
}) {
  const map = useMapEvents({
    click: (e) => {
      if (addMosqueMode) onAddMosque(e.latlng.lat, e.latlng.lng);
    },
  });
  useEffect(() => {
    map.getContainer().style.cursor = addMosqueMode ? "crosshair" : "";
  }, [addMosqueMode, map]);
  return null;
}

// ─── Fly to user location when it changes ────────────────────────────────────
function UserLocationMarker({
  position,
}: {
  position: { lat: number; lng: number } | null;
}) {
  const map = useMap();
  const prevPos = useRef<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    if (
      position &&
      (prevPos.current?.lat !== position.lat ||
        prevPos.current?.lng !== position.lng)
    ) {
      map.flyTo([position.lat, position.lng], 15, { duration: 1 });
      prevPos.current = position;
    }
  }, [position, map]);

  if (!position) return null;

  const icon = L.divIcon({
    className: "",
    html: `<div style="
        width:18px;height:18px;
        background:#3b82f6;
        border:3px solid white;
        border-radius:50%;
        box-shadow:0 0 0 5px rgba(59,130,246,0.3);
      "></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });

  return <Marker position={[position.lat, position.lng]} icon={icon} />;
}

// ─── Main Map Component ───────────────────────────────────────────────────────
interface MapProps {
  mosques: MosqueWithStatus[];
  onBoundsChange: (bounds: {
    north: number; south: number; east: number; west: number;
  }) => void;
  userLocation: { lat: number; lng: number } | null;
  addMosqueMode: boolean;
  onAddMosque: (lat: number, lng: number) => void;
}

// Mymensingh city center
const CENTER: [number, number] = [24.7468253, 90.4055881];

export default function Map({
  mosques,
  userLocation,
  addMosqueMode,
  onAddMosque,
}: MapProps) {
  // Memoize markers — only rebuild when mosque array reference changes
  const markers = useMemo(
    () =>
      mosques.map((mosque) => (
        <Marker
          key={mosque.id}
          position={[mosque.latitude, mosque.longitude]}
          icon={getIcon(mosque.status)}
        >
          {/* Permanent name label shown next to the marker */}
          <Tooltip
            permanent
            direction="right"
            offset={[10, -20]}
            className="mosque-label"
          >
            {mosque.name}
          </Tooltip>

          <Popup
            maxWidth={320}
            minWidth={280}
            autoPan={true}
            keepInView={true}
          >
            <MosquePopup mosque={mosque} />
          </Popup>
        </Marker>
      )),
    [mosques]
  );

  return (
    <MapContainer
      center={CENTER}
      zoom={13}
      className="w-full h-full"
      scrollWheelZoom={true}
      preferCanvas={false}
      style={{ zIndex: 0 }}
      // Disable fade animation so tiles appear instantly
      fadeAnimation={false}
      markerZoomAnimation={true}
    >
      {/*
        CartoDB Voyager — fast CDN, lightweight tiles, no API key needed.
        maxNativeZoom=18 prevents unnecessary tile fetches when zooming in.
      */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        subdomains="abcd"
        maxZoom={20}
        maxNativeZoom={18}
        // keepBuffer=4 means more tiles are cached during pan
        keepBuffer={4}
      />

      <MapClickHandler addMosqueMode={addMosqueMode} onAddMosque={onAddMosque} />
      <UserLocationMarker position={userLocation} />

      {markers}
    </MapContainer>
  );
}
