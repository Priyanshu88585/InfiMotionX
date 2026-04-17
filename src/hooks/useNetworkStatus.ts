"use client";

import { useState, useEffect } from "react";

/**
 * Hook to track network connectivity and offline readiness.
 */
export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(true);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Set initial state
    setIsOnline(navigator.onLine);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Check if Service Worker is active and controlling the page
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.ready.then(() => {
        setIsReady(true);
      });
    }

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return { isOnline, isReady };
}
