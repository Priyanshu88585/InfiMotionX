"use client";

import { useEffect, useRef } from "react";
import { usePersonalization } from "@/context/PersonalizationContext";

/**
 * Passive interaction tracker.
 * Automatically tracks session engagement for personalization.
 */
export function useInteractionTracker() {
  const { trackInteraction } = usePersonalization();
  const lastTrackedTime = useRef<number>(Date.now());

  useEffect(() => {
    // Increment interaction scores based on session duration
    const interval = setInterval(() => {
      const now = Date.now();
      const elapsed = now - lastTrackedTime.current;
      
      // If user has been active for more than 30 seconds, track engagement
      if (elapsed >= 30000) {
        trackInteraction('handTracking', 0.1); 
        lastTrackedTime.current = now;
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [trackInteraction]);
}
