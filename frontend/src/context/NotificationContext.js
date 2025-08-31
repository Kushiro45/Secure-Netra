// frontend/src/context/NotificationContext.js

import React, { createContext, useState, useContext, useCallback, useEffect } from "react";
import PropTypes from "prop-types";
import MDSnackbar from "components/MDSnackbar";

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const [toast, setToast] = useState(null);
  const [securityAlerts, setSecurityAlerts] = useState([]);
  const securityAlertCount = securityAlerts.length;

  const getToken = () => localStorage.getItem("authToken");

  const showToast = ({ color, icon, title, content }) => {
    setToast({ color, icon, title, content, open: true, dateTime: "Just now" });
  };

  const closeToast = () => {
    if (toast) {
      // Explicitly creating the new state object without spread syntax
      setToast({
        color: toast.color,
        icon: toast.icon,
        title: toast.title,
        content: toast.content,
        dateTime: toast.dateTime,
        open: false,
      });
    }
  };

  // This useEffect hook sets up the WebSocket connection to receive real-time alerts
  useEffect(() => {
    const ws = new WebSocket("ws://localhost:9998");

    ws.onopen = () => {
      console.log("Connected to real-time alerts WebSocket.");
    };

    ws.onmessage = (event) => {
      try {
        const alert = JSON.parse(event.data);
        console.log("Received WebSocket alert:", alert);

        // Prepare default notification properties
        let notificationProps = {
          title: alert.type,
          content: alert.details,
          icon: "info",
          color: "info",
        };

        // Customize the notification based on the alert type from the server
        switch (alert.type) {
          case "Configuration Change":
            notificationProps.icon = "settings";
            // Make removal more prominent (yellow/warning)
            notificationProps.color = alert.threatLevel === "Medium" ? "warning" : "info";
            break;
          case "Camera Status":
            if (alert.threatLevel === "High") {
              notificationProps.icon = "videocam_off";
              notificationProps.color = "error";
            } else {
              notificationProps.icon = "videocam";
              notificationProps.color = "success";
            }
            break;
          case "Brute-Force Attempt":
            notificationProps.icon = "security";
            notificationProps.color = "error";
            break;
          case "Successful Login":
            notificationProps.icon = "login";
            notificationProps.color = "success";
            break;
          // We don't show popups for "Failed Login" by design, as they are for the admin log
          default:
            // For any other types, we can just use the defaults
            break;
        }

        // Show the formatted popup notification
        showToast(notificationProps);
      } catch (error) {
        console.error("Error parsing WebSocket message:", error);
      }
    };

    ws.onclose = () => {
      console.log("Disconnected from real-time alerts WebSocket.");
    };

    // Cleanup: close the connection when the app unmounts
    return () => {
      ws.close();
    };
  }, []); // The empty array ensures this effect runs only once

  const fetchSecurityAlerts = useCallback(async () => {
    try {
      const response = await fetch("http://localhost:5000/api/security-alerts", {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!response.ok) throw new Error("Failed to fetch security alerts");
      const data = await response.json();
      setSecurityAlerts(data);
    } catch (error) {
      console.error(error);
      setSecurityAlerts([]);
    }
  }, []);

  const clearSecurityAlerts = useCallback(async () => {
    try {
      const response = await fetch("http://localhost:5000/api/security-alerts", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!response.ok) throw new Error("Failed to clear alerts");
      setSecurityAlerts([]);
    } catch (error) {
      console.error(error);
    }
  }, []);

  const dismissSecurityAlert = useCallback(
    async (alertId) => {
      setSecurityAlerts((currentAlerts) => currentAlerts.filter((alert) => alert.id !== alertId));
      try {
        const response = await fetch(`http://localhost:5000/api/security-alerts/${alertId}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        if (!response.ok) {
          throw new Error("Failed to dismiss alert on server.");
        }
      } catch (error) {
        console.error(error);
        fetchSecurityAlerts();
      }
    },
    [fetchSecurityAlerts]
  );

  const renderToast = () => {
    if (!toast) return null;
    return (
      <MDSnackbar
        color={toast.color}
        icon={toast.icon}
        title={toast.title}
        content={toast.content}
        dateTime={toast.dateTime}
        open={toast.open}
        onClose={closeToast}
        close={closeToast}
        bgWhite={toast.color === "warning" || toast.color === "error" || toast.color === "success"}
      />
    );
  };

  return (
    <NotificationContext.Provider
      value={{
        showNotification: showToast,
        fetchSecurityAlerts,
        clearSecurityAlerts,
        dismissSecurityAlert,
        securityAlerts,
        securityAlertCount,
      }}
    >
      {renderToast()}
      {children}
    </NotificationContext.Provider>
  );
}

NotificationProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export const useNotification = () => useContext(NotificationContext);
