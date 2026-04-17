/**
 * Lightweight persistence layer for local personalization data.
 * All data stays on the user's device in localStorage.
 */

export interface PersonalizationProfile {
  version: number;
  lastVisited: number;
  visitCount: number;
  interactionScores: {
    handTracking: number;
    pinch: number;
    customText: number;
  };
  preferences: {
    isHandDetectionEnabled: boolean;
    isPinchDetectionEnabled: boolean;
    themeMode: 'dark'; // Placeholder for future expansions
  };
}

const STORAGE_KEY = 'sampark_personalization_v1';

const DEFAULT_PROFILE: PersonalizationProfile = {
  version: 1,
  lastVisited: Date.now(),
  visitCount: 1,
  interactionScores: {
    handTracking: 0,
    pinch: 0,
    customText: 0,
  },
  preferences: {
    isHandDetectionEnabled: true,
    isPinchDetectionEnabled: true,
    themeMode: 'dark',
  },
};

export const personalizationStorage = {
  /**
   * Load the profile from localStorage. Falls back to defaults if not found or corrupted.
   */
  loadProfile(): PersonalizationProfile {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return { ...DEFAULT_PROFILE, lastVisited: Date.now() };

      const parsed = JSON.parse(stored) as PersonalizationProfile;
      
      // Basic version check for future migrations
      if (parsed.version !== DEFAULT_PROFILE.version) {
        return { ...DEFAULT_PROFILE, lastVisited: Date.now() };
      }

      return parsed;
    } catch (error) {
      console.warn('Personalization storage unavailable or corrupt:', error);
      return DEFAULT_PROFILE;
    }
  },

  /**
   * Save the profile to localStorage.
   */
  saveProfile(profile: PersonalizationProfile): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch (error) {
      console.error('Failed to save personalization profile:', error);
    }
  },

  /**
   * Clear the memory and return the user to the default experience.
   */
  resetProfile(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Failed to reset personalization profile:', error);
    }
  },

  /**
   * Helper to check if the experience is "learned" (personalized).
   */
  isPersonalized(profile: PersonalizationProfile): boolean {
    return profile.visitCount > 1 || 
           profile.interactionScores.handTracking > 0 || 
           profile.interactionScores.pinch > 0 ||
           profile.interactionScores.customText > 0;
  }
};
