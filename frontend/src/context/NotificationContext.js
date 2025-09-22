// frontend/src/context/NotificationContext.js

import React, { createContext, useState, useContext, useCallback, useEffect } from "react";
import PropTypes from "prop-types";
import MDSnackbar from "components/MDSnackbar";
import apiClient from "apiClient"; // IMPORTED

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const [toast, setToast] = useState(null);
  const [securityAlerts, setSecurityAlerts] = useState([]);
  const securityAlertCount = securityAlerts.length;

  const showToast = ({ color, icon, title, content }) => {
    setToast({ color, icon, title, content, open: true, dateTime: "Just now" });
  };

  const closeToast = () => {
    if (toast) {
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
    // NOTE: If you secure your WebSocket server, you will need to change 'ws://' to 'wss://'
    // and potentially adjust the port. For now, leaving it as is.
    const ws = new WebSocket("ws://localhost:9998");

    ws.onopen = () => {
      console.log("Connected to real-time alerts WebSocket.");
    };

    ws.onmessage = (event) => {
      try {
        const alert = JSON.parse(event.data);
        console.log("Received WebSocket alert:", alert);

        let notificationProps = {
          title: alert.type,
          content: alert.details,
          icon: "info",
          color: "info",
        };

        switch (alert.type) {
          case "Configuration Change":
            notificationProps.icon = "settings";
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
          default:
            break;
        }
        showToast(notificationProps);
      } catch (error) {
        console.error("Error parsing WebSocket message:", error);
      }
    };

    ws.onclose = () => {
      console.log("Disconnected from real-time alerts WebSocket.");
    };

    return () => {
      ws.close();
    };
  }, []);

  const fetchSecurityAlerts = useCallback(async () => {
    try {
      // REPLACED FETCH
      const data = await apiClient("/api/security-alerts");
      setSecurityAlerts(data);
    } catch (error) {
      console.error(error);
      setSecurityAlerts([]);
    }
  }, []);

  const clearSecurityAlerts = useCallback(async () => {
    try {
      // REPLACED FETCH
      await apiClient("/api/security-alerts", { method: "DELETE" });
      setSecurityAlerts([]);
    } catch (error) {
      console.error(error);
    }
  }, []);

  const dismissSecurityAlert = useCallback(
    async (alertId) => {
      setSecurityAlerts((currentAlerts) => currentAlerts.filter((alert) => alert.id !== alertId));
      try {
        // REPLACED FETCH
        await apiClient(`/api/security-alerts/${alertId}`, { method: "DELETE" });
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
