"use client";
import { MapContainer, TileLayer, Circle } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export default function FarmMap({
  location,
  riskColor = "green",
  zoom = 11, // 11 is good for ~20km radius
}: {
  location: { lat: number; lng: number } | null;
  riskColor?: "red" | "orange" | "green";
  zoom?: number;
}) {
  const defaultIndia = { lat: 22.5937, lng: 78.9629 };
  const center = location || defaultIndia;

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      style={{ height: "300px", width: "100%" }}
      scrollWheelZoom={false}
      key={center.lat + "," + center.lng} // force re-render when location changes
    >
      <TileLayer
        attribution='&copy; OpenStreetMap contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Circle
        center={center}
        radius={location ? 200 : 100000} // 20km for farm, 100km for default
        pathOptions={{
          color: riskColor,
          fillColor: riskColor,
          fillOpacity: 0.3,
        }}
      />
    </MapContainer>
  );
}