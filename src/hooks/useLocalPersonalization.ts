"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { personalizationStorage, PersonalizationProfile } from "@/utils/personalizationStorage";

/**
 * Hook to manage the local personalization lifecycle.
 * Loads the profile on mount and provides functions to adapt the UI.
 */
export function useLocalPersonalization() {
  const [profile, setProfile] = useState<PersonalizationProfile | null>(null);
  const isInitialized = useRef(false);

  // Load profile on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    
    const loaded = personalizationStorage.loadProfile();
    
    // Update visit count for tracking re-visits
    if (!isInitialized.current) {
      const updated = {
        ...loaded,
        visitCount: (loaded.visitCount || 0) + 1,
        lastVisited: Date.now(),
      };
      personalizationStorage.saveProfile(updated);
      setProfile(updated);
      isInitialized.current = true;
    }
  }, []);

  /**
   * Updates specific interaction scores or preferences.
   */
  const trackInteraction = useCallback((type: keyof PersonalizationProfile['interactionScores'], weight: number = 1) => {
    setProfile(prev => {
      if (!prev) return prev;
      const updated = {
        ...prev,
        interactionScores: {
          ...prev.interactionScores,
          [type]: (prev.interactionScores[type] || 0) + weight,
        }
      };
      personalizationStorage.saveProfile(updated);
      return updated;
    });
  }, []);

  /**
   * Saves a direct UI preference (sticky setting).
   */
  const savePreference = useCallback((key: keyof PersonalizationProfile['preferences'], value: any) => {
    setProfile(prev => {
      if (!prev) return prev;
      const updated = {
        ...prev,
        preferences: {
          ...prev.preferences,
          [key]: value,
        }
      };
      personalizationStorage.saveProfile(updated);
      return updated;
    });
  }, []);

  /**
   * Resets everything to factory defaults.
   */
  const reset = useCallback(() => {
    personalizationStorage.resetProfile();
    const fresh = personalizationStorage.loadProfile();
    setProfile(fresh);
    // Refresh page to ensure all components restart with defaults
    window.location.reload();
  }, []);

  return {
    profile,
    isPersonalized: profile ? personalizationStorage.isPersonalized(profile) : false,
    trackInteraction,
    savePreference,
    reset,
  };
}
