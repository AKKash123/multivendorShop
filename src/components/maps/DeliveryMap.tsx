"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const Map = dynamic(() => import("./LeafletMap"), {
  ssr: false,
  loading: () => <p className="muted">Loading map…</p>,
});

const KEY = "deliveryLocation";

export default function DeliveryMap() {
  const [point, setPoint] = useState<[number, number]>([26.5167, 89.5333]); // Alipurduar
  const [view, setView] = useState(0); // changing this re-centres the map
  const [message, setMessage] = useState("");
  const [locating, setLocating] = useState(false);

  function moveTo(next: [number, number]) {
    setPoint(next);
    setView((v) => v + 1);
  }

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (Number.isFinite(saved?.[0]) && Number.isFinite(saved?.[1])) moveTo([saved[0], saved[1]]);
    } catch {}
  }, []);

  function locate() {
    if (!navigator.geolocation) return setMessage("Your browser cannot share a location.");
    setLocating(true);
    setMessage("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        moveTo([coords.latitude, coords.longitude]);
        setLocating(false);
        setMessage(`Found you to within about ${Math.round(coords.accuracy)} m. Check the marker, then save.`);
      },
      () => {
        setLocating(false);
        setMessage("Could not get your location. Move the marker instead.");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(point));
      setMessage("Location saved for checkout.");
    } catch {
      setMessage("Could not save the location.");
    }
  }

  return (
    <div>
      <p className="muted" style={{ fontSize: 13 }}>Move the marker to your delivery address, or use your current location.</p>
      <Map key={view} position={point} onChange={(next: [number, number]) => { setPoint(next); setMessage(""); }} />
      <p style={{ fontSize: 13 }}>Latitude: {point[0].toFixed(6)} · Longitude: {point[1].toFixed(6)}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        <button type="button" className="btn" onClick={locate} disabled={locating}>{locating ? "Finding you…" : "Use my location"}</button>
        <button type="button" className="btn" onClick={save}>Save this location</button>
      </div>
      <p role="status" style={{ fontSize: 13 }}>{message}</p>
    </div>
  );
}