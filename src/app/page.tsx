"use client";

import { motion } from "framer-motion";
import { useHandTracking } from "@/hooks/useHandTracking";
import { ParticleTextInteraction } from "@/components/ParticleTextInteraction";
import { HUD } from "@/components/HUD";
import { ControlsPanel } from "@/components/ControlsPanel";
import { PersonalizationProvider, usePersonalization } from "@/context/PersonalizationContext";
import { useInteractionTracker } from "@/hooks/useInteractionTracker";
import { OfflineStatus } from "@/components/OfflineStatus";
import { registerServiceWorker } from "@/utils/swRegistration";
import { CameraOff } from "lucide-react";
import { useEffect, useState } from "react";

export default function Home() {
  return (
    <PersonalizationProvider>
      <MainApp />
    </PersonalizationProvider>
  );
}

function MainApp() {
  const [mounted, setMounted] = useState(false);
  const [screenText, setScreenText] = useState("PRIYANSHU");
  const { videoRef, isCameraActive, isModelReady, isHandDetected, handPointsRef, pinchDataRef, pinchState } = useHandTracking();

  const { profile, savePreference, trackInteraction } = usePersonalization();
  useInteractionTracker();

  const [isHandDetectionEnabled, setIsHandDetectionEnabled] = useState(true);
  const [isPinchDetectionEnabled, setIsPinchDetectionEnabled] = useState(true);

  // Sync state with local profile and register Service Worker on mount
  useEffect(() => {
    setMounted(true);
    registerServiceWorker();

    if (profile) {
      setIsHandDetectionEnabled(profile.preferences.isHandDetectionEnabled);
      setIsPinchDetectionEnabled(profile.preferences.isPinchDetectionEnabled);
    }
  }, [profile]);

  if (!mounted) return null;

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.5, ease: "easeInOut" }}
      className="relative w-full h-screen overflow-hidden bg-black font-[family-name:var(--font-space-grotesk)]"
    >
      {/* Full Screen WebCam Background - Mirrored */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="absolute top-0 left-0 w-full h-full object-cover z-0 opacity-60 scale-x-[-1]"
      />

      <div className="absolute inset-0 bg-black/40 z-0 pointer-events-none" />

      {/* HUD Layer */}
      <HUD 
        isCameraActive={isCameraActive}
        isModelReady={isModelReady}
        isHandDetected={isHandDetected}
        screenText={screenText}
        setScreenText={(text) => {
          setScreenText(text);
          trackInteraction('customText', 1);
        }}
      />

      {/* Controls Panel (Right Side) */}
      <ControlsPanel
        isHandDetectionEnabled={isHandDetectionEnabled}
        setIsHandDetectionEnabled={(val) => {
          setIsHandDetectionEnabled(val);
          savePreference('isHandDetectionEnabled', val);
          trackInteraction('handTracking', 1);
        }}
        isPinchDetectionEnabled={isPinchDetectionEnabled}
        setIsPinchDetectionEnabled={(val) => {
          setIsPinchDetectionEnabled(val);
          savePreference('isPinchDetectionEnabled', val);
          trackInteraction('pinch', 1);
        }}
        pinchState={pinchState}
      />

      {/* Physics Particle Layer */}
      <div className="absolute inset-0 z-10 mix-blend-screen pointer-events-none">
        <ParticleTextInteraction 
          handPointsRef={handPointsRef} 
          screenText={screenText} 
          isHandDetectionEnabled={isHandDetectionEnabled}
          isPinchDetectionEnabled={isPinchDetectionEnabled}
          pinchDataRef={pinchDataRef}
        />
      </div>

      {/* Permission Fallback (if camera not allowed) */}
      {!isCameraActive && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="absolute inset-0 z-20 pointer-events-none flex items-center justify-center pt-32"
        >
          <div className="bg-black/50 backdrop-blur-md px-6 py-3 rounded-full border border-white/10 flex items-center gap-3 mt-48">
            <CameraOff size={18} className="text-white/50" />
            <p className="text-white/50 text-sm">Please allow camera access for full interaction.</p>
          </div>
        </motion.div>
      )}
    </motion.main>
  );
}
