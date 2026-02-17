import React, { useState, useEffect } from "react";

const PanicButton = ({
  fallbackLocation = null,
  severity = "high",
  type = "panic",
  onAlertSent,
}) => {
  const [sending, setSending] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [fetchingLocation, setFetchingLocation] = useState(false);

  const getLocation = () =>
    new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          resolve({ lat: pos.coords.latitude, long: pos.coords.longitude }),
        (err) => reject(err.message || "Failed to retrieve location"),
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
      );
    });

  const sendAlert = async () => {
    if (sending) return;

    const token = localStorage.getItem("token");
    if (!token || token === "undefined" || token === "null") {
      setStatusMessage("🔐 Invalid or missing token. Please login again.");
      return;
    }

    setSending(true);
    setFetchingLocation(true);
    setStatusMessage("📍 Fetching location…");

    let location;
    try {
      location = await getLocation();
    } catch (error) {
      console.warn("Location error:", error);
      if (fallbackLocation) {
        location = fallbackLocation;
        setStatusMessage("⚠️ Using fallback location.");
      } else {
        setStatusMessage("❌ Location failed. Try again.");
        setSending(false);
        setFetchingLocation(false);
        return;
      }
    }

    setFetchingLocation(false);
    setStatusMessage("📤 Sending alert…");

    try {
      const response = await fetch("http://localhost:5000/api/alerts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          lat: location.lat,
          long: location.long,
          severity,
          type,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setStatusMessage("✅ Alert sent successfully!");
        if (typeof onAlertSent === "function") onAlertSent();
      } else {
        setStatusMessage("❌ " + (data.message || "Failed to send alert."));
      }
    } catch (error) {
      console.error("Send error:", error);
      setStatusMessage("⚠️ Error sending alert.");
    } finally {
      setSending(false);
      setTimeout(() => setStatusMessage(""), 4000);
    }
  };

  useEffect(() => {
    if (fetchingLocation) {
      const timer = setTimeout(() => {
        setStatusMessage((prev) =>
          prev === "📍 Fetching location…" ? "📡 Still trying…" : prev
        );
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [fetchingLocation]);

  return (
    <div>
      <button
        onClick={sendAlert}
        disabled={sending}
        style={{
          padding: "12px 18px",
          fontSize: "16px",
          backgroundColor: sending ? "#ccc" : "#e53935",
          color: "white",
          borderRadius: "6px",
          cursor: sending ? "not-allowed" : "pointer",
        }}
      >
        {sending ? "⏳ Sending…" : "🚨 Send Emergency Alert"}
      </button>
      {statusMessage && <p style={{ marginTop: "10px" }}>{statusMessage}</p>}
    </div>
  );
};

export default PanicButton;
