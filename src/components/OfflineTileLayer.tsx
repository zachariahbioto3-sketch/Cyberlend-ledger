import { useEffect } from "react";
import { useMap } from "react-leaflet";
import "leaflet.offline";
import L from "leaflet";

export function OfflineTileLayer() {
  const map = useMap();

  useEffect(() => {
    const tileLayer = (L.tileLayer as any).offline(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        attribution: '&copy; OpenStreetMap contributors',
        subdomains: "abc",
      }
    ).addTo(map);

    const saveControl = (L.control as any).savetiles(tileLayer, {
      zoomlevels: [13, 14, 15, 16, 17],
      confirm(layer: any, succCallback: any) {
        if (window.confirm(`Save ${layer._tilesforSave.length} map tiles for offline use?`)) {
          succCallback();
        }
      },
      confirmRemoval(layer: any, succCallback: any) {
        if (window.confirm("Remove all saved offline map tiles?")) {
          succCallback();
        }
      },
      saveText: '<span>Save area</span>',
      rmText: '<span>Remove area</span>',
    });
    saveControl.addTo(map);

    return () => {
      map.removeControl(saveControl);
      map.removeLayer(tileLayer);
    };
  }, [map]);

  return null;
}