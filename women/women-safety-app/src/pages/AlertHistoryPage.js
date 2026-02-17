import React, { useState } from "react";
import AlertHistory from "../components/AlertHistory";

const AlertHistoryPage = () => {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  return (
    <div style={{ padding: "20px" }}>
      <h2>📍 Alert History</h2>
      <button onClick={() => setRefreshTrigger((prev) => prev + 1)}>
        🔄 Refresh
      </button>
      <AlertHistory trigger={refreshTrigger} />
    </div>
  );
};

export default AlertHistoryPage;
