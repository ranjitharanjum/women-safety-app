import React, { useState, useEffect } from "react";
import PanicButton from "../components/PanicButton";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./AlertsPage.css";

const AlertsPage = () => {
  const [livePosition, setLivePosition] = useState(null);
  const [accuracy, setAccuracy] = useState(null);
  const [geoError, setGeoError] = useState(null);
  const mockLocation = { lat: 12.9724, long: 77.5806 }; // Bengaluru fallback

  useEffect(() => {
    if (!navigator.geolocation) {
      setGeoError("❌ Geolocation is not supported.");
      setLivePosition(mockLocation);
      return;
    }

    const geoSuccess = (pos) => {
      const { latitude, longitude, accuracy: acc } = pos.coords;
      console.log("Live position received:", pos);
      setLivePosition({ lat: latitude, long: longitude }); // consistent field name
      setAccuracy(acc);
      setGeoError(null); // Clear errors once successful
    };

    const geoErrorCallback = (err) => {
      switch (err.code) {
        case 1:
          setGeoError("📵 Permission denied. Please enable location access.");
          break;
        case 2:
          setGeoError("🌐 Position unavailable. Try moving to an open area.");
          break;
        case 3:
          setGeoError("⏱️ Location request timed out. Please try again.");
          break;
        default:
          setGeoError("❌ An unknown location error occurred.");
      }
      console.error("Geolocation error:", err.message);
      setLivePosition(mockLocation); // fallback for display & alert
    };

    navigator.geolocation.getCurrentPosition(geoSuccess, geoErrorCallback, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    });

    const watchId = navigator.geolocation.watchPosition(
      geoSuccess,
      geoErrorCallback,
      {
        enableHighAccuracy: true,
        maximumAge: 10000,
        timeout: 10000,
      }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  return (
    <div style={{ fontFamily: "Arial, sans-serif", padding: "20px" }}>
      <h2>🚨 Alert Dashboard</h2>
      <PanicButton
        fallbackLocation={livePosition}
        onAlertSent={() => console.log("Alert sent!")}
      />

      <h3>📡 Your Live Location</h3>
      {geoError && (
        <div>
          <p style={{ color: "red" }}>{geoError}</p>
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: "10px",
              padding: "8px 12px",
              borderRadius: "5px",
              backgroundColor: "#e74c3c",
              color: "#fff",
              border: "none",
              cursor: "pointer",
            }}
          >
            🔄 Retry Location
          </button>
        </div>
      )}

      {livePosition ? (
        <>
          {accuracy !== null && accuracy > 100 && (
            <p style={{ color: "orange" }}>
              ⚠️ Approximate location (±{Math.round(accuracy)}m)
            </p>
          )}
          <MapContainer
            center={[livePosition.lat, livePosition.long]}
            zoom={accuracy && accuracy < 50 ? 16 : 13}
            style={{
              height: "300px",
              width: "100%",
              marginBottom: "30px",
              borderRadius: "8px",
            }}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Marker position={[livePosition.lat, livePosition.long]}>
              <Popup>
                📍 You are here
                <br />
                Lat: {livePosition.lat}
                <br />
                Long: {livePosition.long}
                <br />
                Accuracy: ±{Math.round(accuracy)}m
              </Popup>
            </Marker>
          </MapContainer>
        </>
      ) : (
        !geoError && <p>Fetching location…</p>
      )}
    </div>
  );
};

export default AlertsPage;
