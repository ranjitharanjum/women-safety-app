import React, { useState } from "react";
import "./ContactsForm.css";

const ContactsForm = ({ fetchContacts }) => {
  const [contact, setContact] = useState({ name: "", phone: "" });

  const isValidPhone = /^[6-9]\d{9}$/.test(contact.phone);
  const isValidName = contact.name.trim().length >= 2;
  const isFormValid = isValidName && isValidPhone;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFormValid) return alert("Enter valid name and phone");

    const token = localStorage.getItem("token");
    if (!token) return alert("Please login");

    try {
      const res = await fetch("http://localhost:5000/api/contacts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(contact),
      });

      const data = await res.json();
      if (data.success) {
        alert("✅ Contact saved!");
        setContact({ name: "", phone: "" });
        fetchContacts();
      } else {
        alert("❌ " + data.message);
      }
    } catch (err) {
      console.error("Error:", err);
      alert("Server error");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={contact.name}
        onChange={(e) => setContact({ ...contact, name: e.target.value })}
        placeholder="Name"
      />
      <input
        value={contact.phone}
        onChange={(e) => setContact({ ...contact, phone: e.target.value })}
        placeholder="Phone"
      />
      <button type="submit" disabled={!isFormValid}>
        ➕ Add Contact
      </button>
    </form>
  );
};

export default ContactsForm;
