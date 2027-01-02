import React from "react";
import { MapContainer, Marker, Popup } from "react-leaflet";
import { OfflineTileLayer } from "./OfflineTileLayer";
import L from "leaflet";
import { Loan } from "../types";

import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

interface ClientsMapProps {
  loans: Loan[];
  theme: any;
  focusClientKey?: string | null;
}

const DEFAULT_CENTER: [number, number] = [-1.2921, 36.8219];

export const ClientsMap: React.FC<ClientsMapProps> = ({ loans, focusClientKey }) => {
  const mono = "var(--font-mono)";

  const clientsWithLocation = React.useMemo(() => {
    const byPhone: Record<string, Loan> = {};
    loans.forEach((l) => {
      if (l.borrowerLocation) byPhone[l.borrowerPhone] = l;
    });
    return Object.values(byPhone);
  }, [loans]);

  const focused = focusClientKey ? clientsWithLocation.find((l) => l.borrowerPhone === focusClientKey) : null;
  const center: [number, number] = focused?.borrowerLocation
    ? [focused.borrowerLocation.lat, focused.borrowerLocation.lng]
    : clientsWithLocation[0]?.borrowerLocation
      ? [clientsWithLocation[0].borrowerLocation!.lat, clientsWithLocation[0].borrowerLocation!.lng]
      : DEFAULT_CENTER;

  return (
    <div className="p-6 border-t" style={{ borderColor: "var(--border)" }}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="cl-mono text-xs font-bold uppercase tracking-widest" style={{ color: "var(--foreground)" }}>
          Client Locations
        </h3>
        <span className="text-[10px]" style={{ fontFamily: mono, color: "var(--muted-foreground)" }}>
          {clientsWithLocation.length} PINNED
        </span>
      </div>
      <div style={{ height: 320, borderRadius: 16, overflow: "hidden" }}>
        <MapContainer center={center} zoom={focused ? 15 : 11} style={{ height: "100%", width: "100%" }}>
          <OfflineTileLayer />
          {clientsWithLocation.map((l) => (
            <Marker key={l.borrowerPhone} position={[l.borrowerLocation!.lat, l.borrowerLocation!.lng]}>
              <Popup>
                <span style={{ fontFamily: mono }}>{l.borrowerName}</span><br />
                {l.borrowerPhone}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
      {clientsWithLocation.length === 0 && (
        <p className="text-xs mt-2" style={{ color: "var(--muted-foreground)", fontFamily: mono }}>
          No client locations pinned yet.
        </p>
      )}
    </div>
  );
};