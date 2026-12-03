
import { useState, useEffect } from "react";
import api from "../services/api";

export function useBackend() {
  const [backendStatus, setBackendStatus] =
    useState("checking");

  const [databaseStatus, setDatabaseStatus] =
    useState("checking");

  useEffect(() => {
    let active = true;
    let checking = false;

    async function checkConnection() {
      if (checking) return;

      checking = true;

      try {
        await api.get("/health", {
          timeout: 5000
        });

        if (!active) return;

        setBackendStatus("connected");

        try {
          const response = await api.get(
            "/health/database",
            { timeout: 15000 }
          );

          if (active) {
            setDatabaseStatus(
              response.data?.status === "connected"
                ? "connected"
                : "disconnected"
            );
          }

        } catch {
          if (active) {
            setDatabaseStatus("disconnected");
          }
        }

      } catch {
        if (active) {
          setBackendStatus("disconnected");
          setDatabaseStatus("disconnected");
        }

      } finally {
        checking = false;
      }
    }

    checkConnection();

    const interval = setInterval(
      checkConnection,
      30000
    );

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  return {
    backendStatus,
    databaseStatus
  };
}
