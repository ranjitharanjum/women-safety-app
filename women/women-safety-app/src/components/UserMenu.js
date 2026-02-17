import React, { useState, useEffect } from "react";

const menuStyle = {
  position: "absolute",
  top: "60px",
  right: "10px",
  backgroundColor: "#fff",
  border: "1px solid #ccc",
  borderRadius: "6px",
  boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
  width: "200px",
  zIndex: 1000,
};

const itemStyle = {
  padding: "10px",
  borderBottom: "1px solid #eee",
  cursor: "pointer",
  textAlign: "left",
};

const UserMenu = ({ onLogout }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      const res = await fetch("http://localhost:5000/api/auth/me", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      const data = await res.json();
      if (data.success) {
        setProfile(data);
      }
    };
    fetchProfile();
  }, []);

  return (
    <div style={{ position: "relative" }}>
      <img
        src="/avatar.png" // 🧑 Replace with a default avatar or initials
        alt="User"
        onClick={() => setShowMenu(!showMenu)}
        style={{
          width: "40px",
          height: "40px",
          borderRadius: "50%",
          cursor: "pointer",
        }}
      />
      {showMenu && (
        <div style={menuStyle}>
          <div style={itemStyle}>
            <strong>{profile?.name}</strong>
            <br />
            {profile?.email}
            <br />
            {profile?.phone}
          </div>
          <div
            style={{ ...itemStyle, borderBottom: "none", color: "red" }}
            onClick={onLogout}
          >
            🔓 Logout
          </div>
        </div>
      )}
    </div>
  );
};

export default UserMenu;
