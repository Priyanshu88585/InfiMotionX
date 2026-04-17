"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  vx: number;
  vy: number;
  size: number;
  density: number;
  color: string;
}

export function ParticleTextInteraction({
  handPointsRef,
  screenText,
  isHandDetectionEnabled,
  isPinchDetectionEnabled,
  pinchDataRef,
}: {
  handPointsRef: React.MutableRefObject<{ x: number; y: number }[]>;
  screenText: string;
  isHandDetectionEnabled: boolean;
  isPinchDetectionEnabled: boolean;
  pinchDataRef: React.MutableRefObject<{ isPinching: boolean; centerX: number; centerY: number }>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    let particles: Particle[] = [];
    let animationFrameId: number;
    let canvasWidth = window.innerWidth;
    let canvasHeight = window.innerHeight;

    const mouseRadius = 200; 
    const returnSpeed = 0.08; 
    const friction = 0.85;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      canvasWidth = canvas.width;
      canvasHeight = canvas.height;
      initParticles();
    };

    window.addEventListener("resize", resizeCanvas);

    const initParticles = () => {
      particles = [];
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);

      const text = screenText || "TYPE...";
      ctx.fillStyle = "white";
      const fontSize = Math.min(canvasWidth / 5, 250);
      ctx.font = `900 ${fontSize}px "Space Grotesk", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, canvasWidth / 2, canvasHeight / 2);

      const textCoordinates = ctx.getImageData(0, 0, canvasWidth, canvasHeight);
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);

      const step = canvasWidth < 768 ? 4 : 3; 

      const fireColors = [
        "rgba(0,0,0,0)",
        "rgba(255, 60, 0, 0.8)",   
        "rgba(255, 120, 0, 0.9)",  
        "rgba(255, 180, 0, 0.9)",  
        "rgba(255, 220, 50, 1)",   
      ];

      for (let y = 0; y < textCoordinates.height; y += step) {
        for (let x = 0; x < textCoordinates.width; x += step) {
          const index = (y * textCoordinates.width + x) * 4;
          const alpha = textCoordinates.data[index + 3];

          if (alpha > 128) {
            const size = Math.random() * 2 + 1.5;
            const color = fireColors[Math.floor(Math.random() * fireColors.length)];

            particles.push({
              x: x + (Math.random() * 10 - 5), 
              y: y + (Math.random() * 10 - 5),
              baseX: x,
              baseY: y,
              vx: 0,
              vy: 0,
              size,
              density: Math.random() * 40 + 5,
              color,
            });
          }
        }
      }
    };

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);
      ctx.globalCompositeOperation = "lighter";

      const points = handPointsRef.current;
      ctx.shadowBlur = 0; 

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // PINCH MAGNETIC COMPRESSION LAYER
        let isCompressing = false;
        
        if (isPinchDetectionEnabled && pinchDataRef.current.isPinching) {
          isCompressing = true;
          const cx = pinchDataRef.current.centerX;
          const cy = pinchDataRef.current.centerY;
          const dx = cx - p.x;
          const dy = cy - p.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance > 10) {
            const forceDirectionX = dx / distance;
            const forceDirectionY = dy / distance;
            const force = 1.2; 
            
            p.vx += forceDirectionX * force * (p.density * 0.15);
            p.vy += forceDirectionY * force * (p.density * 0.15);
          }
        } 
        else if (isHandDetectionEnabled) {
          for (let pt of points) {
            const dx = pt.x - p.x;
            const dy = pt.y - p.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < mouseRadius) {
              const forceDirectionX = dx / distance;
              const forceDirectionY = dy / distance;
              const force = (mouseRadius - distance) / mouseRadius;
              
              const directionX = -forceDirectionX * force * (p.density * 1.5);
              const directionY = -forceDirectionY * force * (p.density * 1.5);

              p.vx += directionX;
              p.vy += directionY;
            }
          }
        }

        const currentReturnSpeed = isCompressing ? returnSpeed * 0.2 : returnSpeed;
        const currentFriction = isCompressing ? friction * 0.95 : friction;

        const rdx = p.baseX - p.x;
        const rdy = p.baseY - p.y;
        p.vx += rdx * currentReturnSpeed;
        p.vy += rdy * currentReturnSpeed;

        p.vx *= currentFriction;
        p.vy *= currentFriction;
        p.x += p.vx;
        p.y += p.vy;

        ctx.fillStyle = p.color;
        
        const speedMultiplier = isCompressing ? 0.05 : 0.25;
        const speedX = Math.abs(p.vx);
        const speedY = Math.abs(p.vy);
        
        const compressionShrink = isCompressing ? p.size * 0.5 : 0;
        const dynamicSize = Math.max(0.2, p.size - compressionShrink);

        ctx.fillRect(p.x, p.y, dynamicSize + speedX * speedMultiplier, dynamicSize + speedY * speedMultiplier);
      }
    };

    document.fonts.ready.then(() => {
      resizeCanvas();
      animate();
    });

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [handPointsRef, screenText, isHandDetectionEnabled, isPinchDetectionEnabled, pinchDataRef]);

  return (
    <canvas
      ref={canvasRef}
      className="block absolute top-0 left-0 w-full h-full"
    />
  );
}
