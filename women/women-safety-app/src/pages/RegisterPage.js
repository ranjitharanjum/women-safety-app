import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./RegisterPage.css";

const RegisterPage = () => {
  const [userInfo, setUserInfo] = useState({
    name: "",
    phone: "",
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
  });
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    if (userInfo.password !== userInfo.confirmPassword) {
      alert("❌ Passwords do not match");
      return;
    }
    try {
      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userInfo),
      });
      const data = await res.json();
      if (data.success) {
        alert("✅ Registration successful!");
        navigate("/login");
      } else {
        alert("❌ " + (data.message || "Failed to register"));
      }
    } catch (err) {
      alert("❌ Network error");
      console.error(err);
    }
  };

  return (
    <div className="register-container">
      <h2>📝 Register</h2>
      <form onSubmit={handleRegister} className="register-form">
        {[
          "name",
          "phone",
          "email",
          "username",
          "password",
          "confirmPassword",
        ].map((field) => (
          <input
            key={field}
            type={
              field.includes("password")
                ? "password"
                : field === "email"
                ? "email"
                : "text"
            }
            placeholder={field.replace(/([A-Z])/g, " $1")}
            value={userInfo[field]}
            onChange={(e) =>
              setUserInfo({ ...userInfo, [field]: e.target.value })
            }
            required
          />
        ))}
        <button type="submit">Register</button>
      </form>
    </div>
  );
};

export default RegisterPage;
