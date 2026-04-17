"use client";

import { motion } from "framer-motion";
import { usePersonalization } from "@/context/PersonalizationContext";

/**
 * A subtle indicator that the experience has adapted to the user.
 */
export function PersonalizationBadge() {
  const { isPersonalized } = usePersonalization();

  if (!isPersonalized) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-orange-500/10 border border-orange-500/20"
    >
      <div className="w-1 h-1 rounded-full bg-orange-500 animate-pulse" />
      <span className="text-[7px] font-mono text-orange-400 tracking-widest uppercase">
        Personalized Interface
      </span>
    </motion.div>
  );
}
