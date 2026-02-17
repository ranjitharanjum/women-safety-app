import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./LoginPage.css";

const LoginPage = () => {
  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  });
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });

      const data = await res.json();
      if (data.success) {
        localStorage.setItem("token", data.token);

        const profileRes = await fetch("http://localhost:5000/api/auth/me", {
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
        });

        const profileData = await profileRes.json();
        if (profileData.success) {
          localStorage.setItem("user", JSON.stringify(profileData));
          console.log("User Profile:", profileData);
        } else {
          console.warn("⚠️ Profile fetch failed:", profileData.message);
        }

        alert("✅ Login successful!");
        navigate("/dashboard");
      } else {
        alert("❌ " + (data.message || "Login failed"));
      }
    } catch (err) {
      alert("❌ Network error");
      console.error(err);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <h2>🔐 Login</h2>
        <form onSubmit={handleLogin} className="login-form">
          <input
            type="text"
            placeholder="Username"
            value={credentials.username}
            onChange={(e) =>
              setCredentials({ ...credentials, username: e.target.value })
            }
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={credentials.password}
            onChange={(e) =>
              setCredentials({ ...credentials, password: e.target.value })
            }
            required
          />
          <button type="submit">Login</button>
        </form>
        <p>
          No account?{" "}
          <span className="link-text" onClick={() => navigate("/register")}>
            Register
          </span>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
