import { motion } from "framer-motion";
import { Hand, HandMetal, Activity, Trash2 } from "lucide-react";
import { usePersonalization } from "@/context/PersonalizationContext";
import { PersonalizationBadge } from "./PersonalizationBadge";

interface ControlsPanelProps {
  isHandDetectionEnabled: boolean;
  setIsHandDetectionEnabled: (val: boolean) => void;
  isPinchDetectionEnabled: boolean;
  setIsPinchDetectionEnabled: (val: boolean) => void;
  pinchState: string;
}

export function ControlsPanel({
  isHandDetectionEnabled,
  setIsHandDetectionEnabled,
  isPinchDetectionEnabled,
  setIsPinchDetectionEnabled,
  pinchState,
}: ControlsPanelProps) {
  const ToggleSwitch = ({
    enabled,
    onClick,
    label,
    icon: Icon,
  }: {
    enabled: boolean;
    onClick: () => void;
    label: string;
    icon: any;
  }) => (
    <div className="flex items-center justify-between w-full p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors backdrop-blur-md">
      <div className="flex items-center gap-2">
        <Icon size={14} className={enabled ? "text-orange-500" : "text-white/40"} />
        <span className="text-[10px] font-mono text-white/80">{label}</span>
      </div>
      <button
        onClick={onClick}
        className={`relative inline-flex h-4 w-8 items-center rounded-full transition-colors focus:outline-none overflow-hidden ${
          enabled ? "bg-orange-500" : "bg-white/20"
        }`}
      >
        <motion.div
          animate={{ x: enabled ? 16 : 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className="inline-block h-3 w-3 transform rounded-full bg-white ml-0.5"
        />
      </button>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8, delay: 0.5 }}
      className="absolute right-6 top-1/2 -translate-y-1/2 w-72 hidden md:flex flex-col gap-3 z-30 pointer-events-auto"
    >
      <div className="p-4 rounded-xl bg-black/60 border border-white/10 backdrop-blur-xl shadow-2xl flex flex-col gap-3">
        
        <div className="flex items-center justify-between mb-1">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <Activity size={16} className="text-orange-500" />
              <h2 className="text-xs font-bold tracking-widest text-white/90">COMMAND CENTER</h2>
            </div>
            <PersonalizationBadge />
          </div>
        </div>

        <ToggleSwitch enabled={isHandDetectionEnabled} onClick={() => setIsHandDetectionEnabled(!isHandDetectionEnabled)} label="HAND SPACE" icon={Hand} />
        <ToggleSwitch enabled={isPinchDetectionEnabled} onClick={() => setIsPinchDetectionEnabled(!isPinchDetectionEnabled)} label="PINCH GRAVITY" icon={HandMetal} />
        
        {/* Status Indicators */}
        <div className="mt-1 flex flex-col gap-2 px-1">
          {isPinchDetectionEnabled && (
            <div className="flex items-center gap-2">
              <div className={`w-1.5 h-1.5 rounded-full ${pinchState === "DETECTED" ? "bg-orange-500 shadow-[0_0_8px_#f97316]" : pinchState === "RECOVERING" ? "bg-yellow-500" : "bg-white/20"}`} />
              <span className="text-[9px] font-mono text-white/40 tracking-wider">
                PINCH: {pinchState}
              </span>
            </div>
          )}

          <div className="h-px w-full bg-white/5 my-1" />
          
          <button
            onClick={() => {
              if (confirm("Reset local experience memory?")) {
                const { reset } = require("@/context/PersonalizationContext").usePersonalization();
                reset();
              }
            }}
            className="flex items-center gap-2 text-white/20 hover:text-red-500/60 transition-colors text-[8px] font-mono tracking-widest uppercase mt-1 w-fit group"
          >
            <Trash2 size={10} className="group-hover:animate-pulse" />
            Reset Local Memory
          </button>
        </div>

      </div>
    </motion.div>
  );
}
