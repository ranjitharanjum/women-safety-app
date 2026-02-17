import React, { useEffect, useState, useCallback } from "react";
import "./AlertHistory.css";

const AlertHistory = ({ trigger }) => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const GEOAPIFY_API_KEY = "5cf7330d5e744f0e8a582d558ce7dc07";

  const getLocationDetails = async (lat, lon) => {
    const res = await fetch(
      `https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lon}&apiKey=${GEOAPIFY_API_KEY}`
    );
    const data = await res.json();
    return data.features[0]?.properties || {};
  };

  const fetchAlerts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/alerts/mine", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      const result = await res.json();

      const enriched = await Promise.all(
        (result.alerts || []).map(async (alert) => {
          if (
            !alert.location ||
            alert.location.lat == null ||
            alert.location.long == null
          ) {
            console.warn("Alert skipped due to missing location:", alert);
            return alert;
          }

          return {
            ...alert,
            locationDetails: await getLocationDetails(
              alert.location.lat,
              alert.location.long
            ),
          };
        })
      );

      setAlerts(enriched);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlerts();
  }, [trigger, fetchAlerts]);

  return (
    <div className="alert-history-container">
      <h2 className="section-title">Alert History</h2>

      {loading ? (
        <p>Loading alerts...</p>
      ) : (
        <ul className="alert-list">
          {alerts.map((alert) => (
            <li key={alert._id} className="alert-card">
              <div className="alert-card-header">
                <span className="alert-icon">⚠️</span> Alert Details
              </div>
              <div className="alert-card-body">
                <p>
                  <strong>Date & Time:</strong>{" "}
                  {new Date(alert.timestamp).toLocaleString()}
                </p>
                <p>
                  <strong>Location:</strong>{" "}
                  {alert.locationDetails?.city || "Unknown"},{" "}
                  {alert.locationDetails?.state || "?"},{" "}
                  {alert.locationDetails?.country || "?"}
                </p>
                <p>
                  <strong>Coordinates:</strong> {alert.location?.lat ?? "?"},{" "}
                  {alert.location?.long ?? "?"}
                </p>
                {alert.image && <img src={alert.image} alt="Alert visual" />}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AlertHistory;
