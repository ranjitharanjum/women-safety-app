import React, { useEffect, useState } from "react";
import PanicButton from "../components/PanicButton";
import ContactsForm from "../components/ContactsForm";
import ContactList from "../components/ContactList";
import AlertHistory from "../components/AlertHistory";

const Home = () => {
  const [contacts, setContacts] = useState([]);
  const [alertTrigger, setAlertTrigger] = useState(0);

  const fetchContacts = async () => {
    const res = await fetch("http://localhost:5000/api/contacts", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    const data = await res.json();
    setContacts(data);
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h2>👋 Welcome to Your Safety Center</h2>
      <PanicButton onAlertSent={() => setAlertTrigger((t) => t + 1)} />
      <AlertHistory trigger={alertTrigger} />
      <ContactsForm fetchContacts={fetchContacts} />
      <ContactList contacts={contacts} fetchContacts={fetchContacts} />
    </div>
  );
};

export default Home;
