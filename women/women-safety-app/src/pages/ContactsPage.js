import React, { useEffect, useState } from "react";
import ContactsForm from "../components/ContactsForm";
import ContactList from "../components/ContactList";


const pageStyle = {
  maxWidth: "640px",
  margin: "40px auto",
  padding: "30px",
  backgroundColor: "#fff4f9",
  borderRadius: "12px",
  border: "2px dashed #ff89b8",
  fontFamily: "'Comic Neue', cursive",
  color: "#c6006e",
  boxShadow: "0 6px 20px rgba(255, 137, 184, 0.3)",
};


const ContactsPage = () => {
  const [contacts, setContacts] = useState([]);

  const fetchContacts = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      console.warn("🔒 No token found. User may not be logged in.");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/contacts", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const text = await res.text();
        console.error("🛑 Contact fetch failed:", text);
        return;
      }

      const data = await res.json();
      setContacts(data.contacts);
    } catch (err) {
      console.error("⚠️ Error fetching contacts:", err);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  return (
    <div style={pageStyle}>
      <h2 style={{ textAlign: "center", color: "#333" }}>
        📇 Manage Emergency Contacts
      </h2>
      <ContactsForm fetchContacts={fetchContacts} />
      <ContactList contacts={contacts} fetchContacts={fetchContacts} />
    </div>
  );
};

export default ContactsPage;
