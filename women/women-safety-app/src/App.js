import React, { useState, useEffect } from "react";
import { UserContext } from "./context/UserContext";

import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useNavigate,
  Navigate,
} from "react-router-dom";

// Pages
import Dashboard from "./pages/Dashboard";
import ContactsPage from "./pages/ContactsPage";
import AlertsPage from "./pages/AlertsPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import AlertHistoryPage from "./pages/AlertHistoryPage";

// Modal
import AuthModal from "./components/AuthModal";

// Styles
import "./App.css";

// Get initials from name for avatar
const getInitials = (name) =>
  name
    ? name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
    : "U";

// 🧭 Navigation Bar
const NavBar = ({ user, onLogout, onOpenModal }) => {
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);

  return (
    <nav className="navbar">
      <div className="brand">🚨 Emergency App</div>
      <div className="nav-links">
        <Link to="/dashboard">📊 Dashboard</Link>
        <Link to="/">📇 Contacts</Link>
        <Link to="/alerts">🚨 Alerts</Link>
        <Link to="/history">🗂️ History</Link>

        {!user ? (
          <button onClick={onOpenModal}>Login/Register</button>
        ) : (
          <div className="user-section">
            <div
              className="avatar"
              onClick={() => setShowMenu((prev) => !prev)}
              title="Profile"
            >
              {getInitials(user.name)}
            </div>
            {showMenu && (
              <div className="dropdown-menu">
                <div style={{ marginBottom: "8px" }}>
                  <strong>{user.name}</strong> <br />
                  {user.email} <br />
                  {user.phone}
                </div>
                <button onClick={onLogout} style={{ color: "red" }}>
                  🔓 Logout
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

// 🔐 Private Route
const PrivateRoute = ({ element: Component }) => {
  const token = localStorage.getItem("token");
  return token ? <Component /> : <Navigate to="/" />;
};

// 🌟 Main App Component
const App = () => {
  const [user, setUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const fetchUser = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch("http://localhost:5000/api/auth/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (data.success && data.user) setUser(data.user);
    } catch (err) {
      console.error("User fetch error:", err);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
    window.location.href = "/";
  };

  return (
    <UserContext.Provider value={{ user, setUser }}>
      <Router>
        <NavBar
          user={user}
          onLogout={handleLogout}
          onOpenModal={() => setShowAuthModal(true)}
        />
        <main style={{ padding: "20px" }}>
          <Routes>
            <Route
              path="/dashboard"
              element={<PrivateRoute element={Dashboard} />}
            />
            <Route path="/" element={<ContactsPage />} />
            <Route
              path="/alerts"
              element={<PrivateRoute element={AlertsPage} />}
            />
            <Route
              path="/history"
              element={<PrivateRoute element={AlertHistoryPage} />}
            />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Routes>
        </main>
        <AuthModal
          show={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          setUser={setUser}
        />
      </Router>
    </UserContext.Provider>
  );
};

export default App;
