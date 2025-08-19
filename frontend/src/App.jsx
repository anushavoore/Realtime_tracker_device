import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function App() {
  const mapRef = useRef(null);
  const layerRef = useRef(L.layerGroup());   // holds markers
  const [count, setCount] = useState(0);

  useEffect(() => {
    const map = L.map("map").setView([38.627, -90.199], 11);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
    }).addTo(map);
    layerRef.current.addTo(map);
    mapRef.current = map;

    const pull = async () => {
      const res = await fetch(`${API}/api/locations/latest/`);
      if (!res.ok) return;
      const data = await res.json(); // [{id, device, lat, lng, created_at}, ...]

      // update device count
      setCount(data.length);

      // clear previous markers
      layerRef.current.clearLayers();

      // add fresh markers
      const latlngs = [];
      data.forEach((d) => {
        let lat = Number(d.lat);
        let lng = Number(d.lng);

        // fix swapped coordinates if needed
        if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return; // bad data
        if (Math.abs(lat) < 1 && Math.abs(lng) > 1 && Math.abs(lng) <= 90) {
          // optional heuristic; remove if you validate at POST time
          [lat, lng] = [lng, lat];
        }

        const m = L.marker([lat, lng]).bindPopup(
          `<strong>${d.device?.name || "Device"}</strong><br/>${lat.toFixed(
            5
          )}, ${lng.toFixed(5)}`
        );
        m.addTo(layerRef.current);
        latlngs.push([lat, lng]);
      });

      // fit map if we have points
      if (latlngs.length) {
        mapRef.current.fitBounds(latlngs, { padding: [30, 30] });
      }
    };

    // initial + interval
    pull();
    const id = setInterval(pull, 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <div>
      <h1 style={{ margin: "1rem" }}>Real-Time Location Dashboard</h1>
      <div className="stats">
        <div className="card">
          <div>Total Devices</div><strong>{count}</strong>
        </div>
        <div className="card">
          <div>Last Update</div><strong>{new Date().toLocaleTimeString()}</strong>
        </div>
      </div>
      <div id="map" style={{ height: "70vh" }}></div>
    </div>
  );
}
