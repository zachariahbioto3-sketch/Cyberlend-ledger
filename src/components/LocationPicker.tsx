import React, { useEffect, useState } from "react";
import { MapContainer, Marker, useMapEvents } from "react-leaflet";
import { OfflineTileLayer } from "./OfflineTileLayer";
import L from "leaflet";
import { X, MapPin, Lock } from "lucide-react";

import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

interface LocationPickerProps {
  isOpen: boolean;
  onClose: () => void;
  value?: { lat: number; lng: number };
  locked?: boolean;
  onConfirm: (loc: { lat: number; lng: number }) => void;
  theme: any;
}

const DEFAULT_CENTER: [number, number] = [-1.2921, 36.8219]; // Nairobi

function ClickHandler({ disabled, onPick }: { disabled: boolean; onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      if (disabled) return;
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export const LocationPicker: React.FC<LocationPickerProps> = ({ isOpen, onClose, value, locked, onConfirm, theme: t }) => {
  const mono = "var(--font-mono)";
  const [pin, setPin] = useState<{ lat: number; lng: number } | null>(value || null);

  useEffect(() => {
    if (isOpen) setPin(value || null);
  }, [isOpen, value]);

  if (!isOpen) return null;

  const center: [number, number] = pin ? [pin.lat, pin.lng] : DEFAULT_CENTER;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4"
      style={{ background: "rgba(17,18,20,0.5)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="w-full max-w-lg rounded-3xl border overflow-hidden flex flex-col"
        style={{ background: t.bgModal, borderColor: t.border, maxHeight: "90vh" }}>

        <div className="flex items-center justify-between px-6 py-4 border-b shrink-0" style={{ borderColor: t.border }}>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4" style={{ color: "var(--foreground)" }} />
            <p className="text-xs font-bold tracking-widest" style={{ fontFamily: mono, color: t.text }}>
              {locked ? "CLIENT LOCATION (LOCKED)" : "SET CLIENT LOCATION"}
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl" style={{ background: t.bgBtn }}>
            <X className="w-4 h-4" style={{ color: t.textMuted }} />
          </button>
        </div>

        <div style={{ height: 360 }}>
          <MapContainer center={center} zoom={pin ? 15 : 7} style={{ height: "100%", width: "100%" }}>
            <OfflineTileLayer />
            <ClickHandler disabled={!!locked} onPick={(lat, lng) => setPin({ lat, lng })} />
            {pin && <Marker position={[pin.lat, pin.lng]} />}
          </MapContainer>
        </div>

        <div className="px-6 py-4 border-t shrink-0 flex items-center justify-between gap-3" style={{ borderColor: t.border }}>
          <p className="text-[10px]" style={{ fontFamily: mono, color: t.textFaint }}>
            {locked
              ? "This location was pinned once and can no longer be changed."
              : pin
                ? `Lat ${pin.lat.toFixed(5)}, Lng ${pin.lng.toFixed(5)}`
                : "Tap the map to place a pin"}
          </p>
          {!locked && (
            <button
              disabled={!pin}
              onClick={() => pin && onConfirm(pin)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold disabled:opacity-40"
              style={{ fontFamily: mono, background: "var(--primary)", color: "var(--primary-foreground)" }}>
              <Lock className="w-3.5 h-3.5" /> CONFIRM & LOCK
            </button>
          )}
        </div>
      </div>
    </div>
  );
};