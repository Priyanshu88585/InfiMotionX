"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Wifi, WifiOff, CheckCircle2 } from "lucide-react";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";

/**
 * A premium status indicator for network connectivity and offline readiness.
 */
export function OfflineStatus() {
  const { isOnline, isReady } = useNetworkStatus();

  return (
    <div className="flex flex-col items-end gap-1.5 pointer-events-none">
      <AnimatePresence mode="wait">
        {!isOnline ? (
          <motion.div
            key="offline"
            initial={{ opacity: 0, scale: 0.9, y: -5 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -5 }}
            className="flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 backdrop-blur-md"
          >
            <WifiOff size={10} className="text-red-400" />
            <span className="text-[8px] font-mono text-red-400 tracking-widest uppercase">
              Offline Mode
            </span>
          </motion.div>
        ) : isReady ? (
          <motion.div
            key="ready"
            initial={{ opacity: 0, scale: 0.9, y: -5 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 backdrop-blur-md"
          >
            <CheckCircle2 size={10} className="text-green-400" />
            <span className="text-[8px] font-mono text-green-400 tracking-widest uppercase">
              Offline Ready
            </span>
          </motion.div>
        ) : (
          <motion.div
            key="online"
            initial={{ opacity: 0, scale: 0.9, y: -5 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 backdrop-blur-md"
          >
            <Wifi size={10} className="text-blue-400" />
            <span className="text-[8px] font-mono text-blue-400 tracking-widest uppercase">
              Online
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
