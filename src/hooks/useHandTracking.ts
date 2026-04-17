import { useEffect, useRef, useState, useCallback } from "react";
import * as tf from "@tensorflow/tfjs";
import * as handpose from "@tensorflow-models/handpose";

// Use the WebGL backend for better performance
import "@tensorflow/tfjs-backend-webgl";
import "@tensorflow/tfjs-backend-cpu"; // Fallback

export function useHandTracking() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isModelReady, setIsModelReady] = useState(false);
  const [isHandDetected, setIsHandDetected] = useState(false);
  const [pinchState, setPinchState] = useState<"IDLE" | "DETECTED" | "RECOVERING">("IDLE");
  
  // Expose an array of points (all fingertips + palm) for high precision tracking
  const handPointsRef = useRef<{ x: number; y: number }[]>([]);
  // Expose pinch tracking strictly to physics loop via Ref to maximize framerate
  const pinchDataRef = useRef({ isPinching: false, centerX: 0, centerY: 0 });

  const loadModelAndInitializeCamera = useCallback(async () => {
    try {
      // 1. Initialize TF backend
      await tf.setBackend("webgl");
      await tf.ready();
      
      // 2. Request Camera
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsCameraActive(true);
      }

      // 3. Load Handpose Model
      const model = await handpose.load();
      setIsModelReady(true);

      // 4. Animation loop for detection
      let animationFrameId: number;
      
      const detectFrame = async () => {
        if (!videoRef.current || videoRef.current.readyState < 2) {
          animationFrameId = requestAnimationFrame(detectFrame);
          return;
        }

        const predictions = await model.estimateHands(videoRef.current);

        if (predictions.length > 0) {
          setIsHandDetected(true);
          const hand = predictions[0];
          
          const vw = window.innerWidth;
          const vh = window.innerHeight;

          // Extract fingertips and palm to create a 6-point precise force field!
          const pointsOfInterest = [
            hand.annotations.thumb[3],
            hand.annotations.indexFinger[3],
            hand.annotations.middleFinger[3],
            hand.annotations.ringFinger[3],
            hand.annotations.pinky[3],
            hand.annotations.palmBase[0]
          ];
          
          const mappedPoints = pointsOfInterest.map(point => {
            if (!point) return null;
            const [x, y] = point;
            const mappedX = vw - (x / 640) * vw;
            const mappedY = (y / 480) * vh;
            return { x: mappedX, y: mappedY };
          }).filter(Boolean) as {x: number, y: number}[];

          handPointsRef.current = mappedPoints;

          // PINCH DETECTION MATH
          const thumbTip = hand.annotations.thumb[3];
          const indexTip = hand.annotations.indexFinger[3];

          if (thumbTip && indexTip) {
            const dx = thumbTip[0] - indexTip[0];
            const dy = thumbTip[1] - indexTip[1];
            const distance = Math.sqrt(dx * dx + dy * dy);

            // Calculate pinch center mapped to screen
            const rawCenterX = (thumbTip[0] + indexTip[0]) / 2;
            const rawCenterY = (thumbTip[1] + indexTip[1]) / 2;
            pinchDataRef.current.centerX = vw - (rawCenterX / 640) * vw;
            pinchDataRef.current.centerY = (rawCenterY / 480) * vh;

            const isCurrentlyPinching = pinchDataRef.current.isPinching;

            // Hysteresis logic
            if (distance < 35 && !isCurrentlyPinching) {
              pinchDataRef.current.isPinching = true;
              setPinchState("DETECTED");
            } else if (distance > 50 && isCurrentlyPinching) {
              pinchDataRef.current.isPinching = false;
              setPinchState("RECOVERING");
              
              setTimeout(() => {
                // Ensure they didn't start pinching again during the timeout delay
                if (!pinchDataRef.current.isPinching) {
                  setPinchState("IDLE");
                }
              }, 1200);
            }
          }

        } else {
          setIsHandDetected(false);
          handPointsRef.current = [];
          
          if (pinchDataRef.current.isPinching) {
             pinchDataRef.current.isPinching = false;
             setPinchState("IDLE");
          }
        }

        animationFrameId = requestAnimationFrame(detectFrame);
      };

      detectFrame();

      return () => {
        cancelAnimationFrame(animationFrameId);
      };
    } catch (error) {
      console.error("Error initializing hand tracking:", error);
    }
  }, []);

  useEffect(() => {
    let cleanup: undefined | (() => void);
    loadModelAndInitializeCamera().then((res) => {
      cleanup = res;
    });

    return () => {
      if (cleanup) cleanup();
    };
  }, [loadModelAndInitializeCamera]);

  return {
    videoRef,
    isCameraActive,
    isModelReady,
    isHandDetected,
    handPointsRef,
    pinchDataRef,
    pinchState
  };
}
