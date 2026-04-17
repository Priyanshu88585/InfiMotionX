"use client";

import { motion } from "framer-motion";
import { OfflineStatus } from "./OfflineStatus";

export function HUD({
  isCameraActive,
  isModelReady,
  isHandDetected,
  screenText,
  setScreenText,
}: {
  isCameraActive: boolean;
  isModelReady: boolean;
  isHandDetected: boolean;
  screenText: string;
  setScreenText: (val: string) => void;
}) {
  return (
    <div className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-6 md:p-8 font-mono text-white/80 uppercase tracking-widest text-xs">
      {/* Top Bar */}
      <div className="flex justify-between items-start pointer-events-auto">
        {/* Top Left - Brand */}
        <div className="flex flex-col gap-4">
          <input
            type="text"
            value={screenText}
            onChange={(e) => setScreenText(e.target.value.toUpperCase())}
            maxLength={12}
            className="text-xl font-bold text-orange-500 tracking-wider font-sans bg-transparent border-b border-orange-500/30 focus:outline-none focus:border-orange-500 w-48 uppercase shadow-none placeholder-white/20 transition-colors"
            placeholder="TYPE HERE..."
          />
          <div className="w-24 h-24 border-2 border-white/20 rounded-xl flex items-center justify-center relative backdrop-blur-sm">
            <span className="text-4xl text-white/50">{`{P}`}</span>
            <div className="absolute w-8 h-1 bg-orange-500 rounded-full bottom-6"></div>
          </div>
        </div>

        {/* Top Center - Gesture Status */}
        <div className="flex flex-col items-center gap-2">
          <div className="bg-black/60 border border-white/10 px-4 py-1.5 rounded-full flex items-center gap-2 backdrop-blur-md">
            <div className={`w-2 h-2 rounded-full ${isHandDetected ? 'bg-orange-500 shadow-[0_0_8px_#f97316]' : 'bg-white/20'}`} />
            <span className="text-[10px]">{isHandDetected ? 'GESTURE ACTIVE' : 'AWAITING HAND'}</span>
          </div>
          <p className="text-[9px] text-white/40 tracking-[0.2em] bg-black/40 px-3 py-1 rounded">
            PUSH SLOWLY - PARTICLES RESIST YOUR HANDS
          </p>
        </div>

        {/* Top Right */}
        <div className="flex flex-col gap-2 items-end">
           <OfflineStatus />
           <div className={`text-[10px] ${isModelReady ? 'text-green-500' : 'text-orange-500'}`}>
             {isModelReady ? 'SYSTEM READY' : 'INITIALIZING...'}
           </div>
           {!isCameraActive && <div className="text-red-500 text-[10px]">CAMERA OFFLINE</div>}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="flex justify-between items-end">
        {/* Bottom Left - Stats */}
        <div className="flex flex-col gap-1.5 text-[9px] font-bold">
          <div className="flex items-center gap-2">
            <span className="text-orange-500/80">PARTICLES:</span> <span>12,400</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-orange-500/80">HANDS:</span> <span>{isHandDetected ? '1' : '0'}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-orange-500/80">RATING:</span> <span>4.9 ★</span>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-orange-500/80">STATUS:</span> <span className="text-white">ONLINE - SECURE</span>
          </div>
        </div>

        {/* Bottom Center - Chips */}
        <div className="flex gap-2 mb-2">
          {["PRIYANSHU", "CODE", "CREATE", "DESIGN", "INDIA"].map((btn, i) => (
            <div
              key={btn}
              className={`px-4 py-1.5 border text-[10px] backdrop-blur-md ${
                i === 0 
                  ? "border-orange-500 bg-orange-500/20 text-orange-400" 
                  : "border-white/10 bg-black/40 text-white/50"
              }`}
            >
              {btn}
            </div>
          ))}
        </div>

        {/* Bottom Right - Metrics */}
        <div className="flex flex-col items-end gap-2 text-[10px] text-orange-500 font-bold backdrop-blur-sm bg-black/20 p-3 rounded border border-white/5">
          <div>5,000+</div>
          <div>4.9★</div>
          <div>+200%</div>
        </div>
      </div>
    </div>
  );
}
