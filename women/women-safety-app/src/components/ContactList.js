import React, { Component } from "react";
import "./ContactList.css";

const ContactList = ({ contacts = [], fetchContacts }) => {
  const handleDelete = async (id) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:5000/api/contacts/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (data.success) {
        fetchContacts();
      } else {
        console.warn("Failed:", data.message);
      }
    } catch (err) {
      console.error("Error deleting contact:", err);
    }
  };

  return (
    <ul>
      {Array.isArray(contacts) &&
        contacts.map((c) => (
          <li key={c._id}>
            {c.name} - {c.phone}
            <button onClick={() => handleDelete(c._id)}>❌ Delete</button>
          </li>
        ))}
    </ul>
  );
};

export default ContactList;
