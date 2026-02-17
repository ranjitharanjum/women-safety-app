import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../context/UserContext";
import "./Dashboard.css";

const DashboardPage = () => {
  const navigate = useNavigate();
  const { user } = useContext(UserContext) || {}; // graceful fallback

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="welcome-text">
          <h1>Welcome, {user?.name || "Guest"} 👋</h1>
          <p>Your safety companion is ready.</p>
        </div>
        <img
          src={`https://ui-avatars.com/api/?name=${
            user?.name || "Guest"
          }&background=0D8ABC&color=fff`}
          alt="User Avatar"
          className="user-avatar"
        />
      </header>

      <section className="dashboard-grid">
        <div className="card" onClick={() => navigate("/alerts")}>
          <h2>🚨 SOS Alert</h2>
          <p>Trigger emergency alert instantly.</p>
        </div>

        <div className="card" onClick={() => navigate("/location")}>
          <h2>📍 Live Location</h2>
          <p>Share your real-time location.</p>
        </div>

        <div className="card" onClick={() => navigate("/history")}>
          <h2>📜 Alert History</h2>
          <p>Review past alerts and responses.</p>
        </div>

        <div className="card" onClick={() => navigate("/helplines")}>
          <h2>📞 Emergency Helplines</h2>
          <p>Access trusted support contacts.</p>
        </div>
      </section>

      <section className="impact-section">
        <h2 className="fade-in-title">Why We Built This App 💜</h2>
        <div className="impact-grid">
          <div className="impact-item">
            <h3 className="fade-in-sub">Without the Companion</h3>
            <ul>
              <li className="fade-in delay-1">
                😨 Freezing in danger can delay help.
              </li>
              <li className="fade-in delay-2">
                🔕 No alert may be sent in time.
              </li>
              <li className="fade-in delay-3">
                📍❌ Location remains untrackable.
              </li>
              <li className="fade-in delay-4">👨‍👩‍👧💔 Families feel helpless.</li>
            </ul>
          </div>
          <div className="impact-item">
            <h3 className="slide-in-sub">With the Companion</h3>
            <ul>
              <li className="slide-in delay-1">☝️🚨 One-tap SOS alerts.</li>
              <li className="slide-in delay-2">
                📍📡 Live location even without interaction.
              </li>
              <li className="slide-in delay-3">
                🛡️📞 Instant access to helplines.
              </li>
              <li className="slide-in delay-4">
                🌍✨ Peace of mind anytime, anywhere.
              </li>
            </ul>
          </div>
        </div>
        <p className="tagline zoom-in">
          Empowering lives with digital safety and care.
        </p>
      </section>
    </div>
  );
};

export default DashboardPage;
