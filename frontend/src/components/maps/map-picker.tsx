"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

const MapContainer = dynamic(
  () => import("react-leaflet").then((m) => m.MapContainer),
  { ssr: false },
);
const TileLayer = dynamic(
  () => import("react-leaflet").then((m) => m.TileLayer),
  { ssr: false },
);
const Marker = dynamic(
  () => import("react-leaflet").then((m) => m.Marker),
  { ssr: false },
);

const PORTO_VELHO = { lat: -8.7619, lng: -63.9039 };

interface MapPickerProps {
  latitude?: number;
  longitude?: number;
  onChange: (lat: number, lng: number) => void;
  height?: string;
}

export function MapPicker({ latitude, longitude, onChange, height = "300px" }: MapPickerProps) {
  const [position, setPosition] = useState({
    lat: latitude ?? PORTO_VELHO.lat,
    lng: longitude ?? PORTO_VELHO.lng,
  });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    import("leaflet/dist/leaflet.css");
    setReady(true);
  }, []);

  const captureLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setPosition({ lat, lng });
        onChange(lat, lng);
      },
      () => alert("Não foi possível obter sua localização"),
    );
  };

  if (!ready) return <div className="rounded-lg bg-muted" style={{ height }} />;

  return (
    <div className="space-y-2">
      <Button type="button" variant="outline" size="sm" onClick={captureLocation}>
        <MapPin className="mr-2 h-4 w-4" />
        Usar minha localização
      </Button>
      <div className="overflow-hidden rounded-lg border border-border" style={{ height }}>
        <MapContainer
          center={[position.lat, position.lng]}
          zoom={14}
          style={{ height: "100%", width: "100%" }}
          scrollWheelZoom
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker
            position={[position.lat, position.lng]}
            eventHandlers={{
              dragend: (e) => {
                const marker = e.target;
                const { lat, lng } = marker.getLatLng();
                setPosition({ lat, lng });
                onChange(lat, lng);
              },
            }}
            draggable
          />
        </MapContainer>
      </div>
    </div>
  );
}
