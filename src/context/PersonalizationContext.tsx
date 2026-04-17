"use client";

import React, { createContext, useContext, ReactNode } from "react";
import { useLocalPersonalization } from "@/hooks/useLocalPersonalization";
import { PersonalizationProfile } from "@/utils/personalizationStorage";

interface PersonalizationContextType {
  profile: PersonalizationProfile | null;
  isPersonalized: boolean;
  trackInteraction: (type: keyof PersonalizationProfile['interactionScores'], weight?: number) => void;
  savePreference: (key: keyof PersonalizationProfile['preferences'], value: any) => void;
  reset: () => void;
}

const PersonalizationContext = createContext<PersonalizationContextType | undefined>(undefined);

export function PersonalizationProvider({ children }: { children: ReactNode }) {
  const personalization = useLocalPersonalization();

  return (
    <PersonalizationContext.Provider value={personalization}>
      {children}
    </PersonalizationContext.Provider>
  );
}

export function usePersonalization() {
  const context = useContext(PersonalizationContext);
  if (context === undefined) {
    throw new Error("usePersonalization must be used within a PersonalizationProvider");
  }
  return context;
}
