import React, { useState } from "react";
import "./AuthModal.css";

const AuthModal = ({ show, onClose, setUser }) => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setFormData((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const toggleMode = () => {
    setIsLoginMode((prev) => !prev);
    setFormData({
      name: "",
      phone: "",
      email: "",
      username: "",
      password: "",
      confirmPassword: "",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const endpoint = isLoginMode ? "/api/auth/login" : "/api/auth/register";
    const payload = isLoginMode
      ? { username: formData.username, password: formData.password }
      : formData;

    if (!isLoginMode && formData.password !== formData.confirmPassword) {
      alert("❌ Passwords do not match");
      return;
    }

    try {
      const res = await fetch(`http://localhost:5000${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        if (isLoginMode) {
          localStorage.setItem("token", data.token);

          // Fetch profile data immediately after login
          const resUser = await fetch("http://localhost:5000/api/auth/me", {
            headers: {
              Authorization: `Bearer ${data.token}`,
            },
          });

          const userData = await resUser.json();
          if (userData.success && userData.user) {
            setUser(userData.user);
          }

          alert("✅ Login successful!");
          onClose();
        } else {
          alert("✅ Registration successful! You may log in.");
          toggleMode(); // Switch to login mode
        }
      } else {
        alert("❌ " + data.message);
      }
    } catch (err) {
      alert("⚠️ Error connecting to server");
      console.error("Auth error:", err);
    }
  };

  if (!show) return null;

  return (
    <div className="auth-overlay">
      <div className="auth-modal">
        <button className="auth-close" onClick={onClose}>
          ✖
        </button>
        <h2>{isLoginMode ? "🔐 Login" : "📝 Register"}</h2>
        <form onSubmit={handleSubmit}>
          {!isLoginMode && (
            <>
              <input
                name="name"
                placeholder="Full Name"
                value={formData.name}
                onChange={handleChange}
                required
              />
              <input
                name="phone"
                placeholder="Phone Number"
                value={formData.phone}
                onChange={handleChange}
                required
              />
              <input
                name="email"
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </>
          )}
          <input
            name="username"
            placeholder="Username"
            value={formData.username}
            onChange={handleChange}
            required
          />
          <input
            name="password"
            type="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
          />
          {!isLoginMode && (
            <input
              name="confirmPassword"
              type="password"
              placeholder="Confirm Password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          )}
          <button type="submit">{isLoginMode ? "Login" : "Register"}</button>
        </form>
        <p>
          {isLoginMode ? "Don't have an account?" : "Already registered?"}{" "}
          <span className="auth-toggle" onClick={toggleMode}>
            {isLoginMode ? "Register here" : "Login here"}
          </span>
        </p>
      </div>
    </div>
  );
};

export default AuthModal;
