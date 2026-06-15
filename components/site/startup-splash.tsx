"use client";

import { useEffect, useRef, useState } from "react";

const DISPLAY_MS = 2000;
const FADE_MS = 360;
const SIGNATURE_IMAGE = "/assets/startup-signature.png";
const TAU = Math.PI * 2;

declare global {
  interface Window {
    __barryStartupSplashLoadId?: number;
  }
}

type Particle = {
  alpha: number;
  color: string;
  phase: number;
  size: number;
  speed: number;
  startX: number;
  startY: number;
  startZ: number;
  targetX: number;
  targetY: number;
  targetZ: number;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function easeOutCubic(value: number) {
  return 1 - (1 - value) ** 3;
}

function isRedOrPinkPixel(red: number, green: number, blue: number) {
  const redDominance = red - Math.max(green, blue);
  return red > 130 && redDominance > 14;
}

function toNeutralInk(red: number, green: number, blue: number) {
  const luminance = red * 0.299 + green * 0.587 + blue * 0.114;
  const ink = Math.round(clamp(luminance, 28, 86));
  return `${ink},${ink},${ink}`;
}

function isSignaturePixel(red: number, green: number, blue: number, alpha: number) {
  if (alpha < 24) return false;
  if (isRedOrPinkPixel(red, green, blue)) return false;
  const brightness = (red + green + blue) / 3;
  return brightness < 235;
}

function buildParticlesFromImage(image: HTMLImageElement, width: number, height: number): Particle[] {
  const sampleCanvas = document.createElement("canvas");
  sampleCanvas.width = image.naturalWidth;
  sampleCanvas.height = image.naturalHeight;
  const sampleContext = sampleCanvas.getContext("2d", { willReadFrequently: true });
  if (!sampleContext) return [];

  sampleContext.drawImage(image, 0, 0);
  const { data } = sampleContext.getImageData(0, 0, sampleCanvas.width, sampleCanvas.height);
  const targetWidth = Math.min(width * 0.86, 1120);
  const targetHeight = Math.min(height * 0.58, 560);
  const scale = Math.min(targetWidth / sampleCanvas.width, targetHeight / sampleCanvas.height);
  const drawWidth = sampleCanvas.width * scale;
  const drawHeight = sampleCanvas.height * scale;
  const offsetX = (width - drawWidth) / 2;
  const offsetY = (height - drawHeight) / 2;
  const step = Math.max(1, Math.round(Math.min(sampleCanvas.width, sampleCanvas.height) / 150));
  const candidates: Particle[] = [];

  for (let y = 0; y < sampleCanvas.height; y += step) {
    for (let x = 0; x < sampleCanvas.width; x += step) {
      const index = (y * sampleCanvas.width + x) * 4;
      const red = data[index];
      const green = data[index + 1];
      const blue = data[index + 2];
      const alpha = data[index + 3];
      if (!isSignaturePixel(red, green, blue, alpha)) continue;

      const angle = Math.random() * TAU;
      const spread = Math.max(width, height) * (0.55 + Math.random() * 0.5);

      candidates.push({
        alpha: 0.82 + Math.random() * 0.16,
        color: toNeutralInk(red, green, blue),
        phase: Math.random() * TAU,
        size: Math.max(1.1, scale * 1.05),
        speed: 0.75 + Math.random() * 1.3,
        startX: width / 2 + Math.cos(angle) * spread,
        startY: height / 2 + Math.sin(angle) * spread * 0.72,
        startZ: (Math.random() - 0.5) * 1100,
        targetX: offsetX + x * scale,
        targetY: offsetY + y * scale,
        targetZ: (Math.random() - 0.5) * 110,
      });
    }
  }

  const maxParticles = Math.min(18000, Math.max(8000, Math.round((width * height) / 105)));
  if (candidates.length <= maxParticles) return candidates;

  return Array.from({ length: maxParticles }, (_, index) => candidates[Math.floor((index / maxParticles) * candidates.length)]);
}

export function StartupSplash() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isHiding, setIsHiding] = useState(false);
  const [isCaptionVisible, setIsCaptionVisible] = useState(false);

  useEffect(() => {
    const currentLoadId = performance.timeOrigin;
    if (window.__barryStartupSplashLoadId === currentLoadId) return;
    window.__barryStartupSplashLoadId = currentLoadId;
    setIsVisible(true);
  }, []);

  useEffect(() => {
    if (!isVisible) return undefined;

    document.body.classList.add("startup-splash-lock");
    setIsCaptionVisible(false);
    const captionTimer = window.setTimeout(() => setIsCaptionVisible(true), 520);
    const hideTimer = window.setTimeout(() => setIsHiding(true), DISPLAY_MS);
    const removeTimer = window.setTimeout(() => setIsVisible(false), DISPLAY_MS + FADE_MS);

    return () => {
      window.clearTimeout(captionTimer);
      window.clearTimeout(hideTimer);
      window.clearTimeout(removeTimer);
      document.body.classList.remove("startup-splash-lock");
    };
  }, [isVisible]);

  useEffect(() => {
    if (!isVisible) return undefined;

    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !context) return undefined;

    let animationFrame = 0;
    let particles: Particle[] = [];
    let sourceImage: HTMLImageElement | null = null;
    let width = 0;
    let height = 0;
    let dpr = 1;
    const startedAt = performance.now();

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = sourceImage ? buildParticlesFromImage(sourceImage, width, height) : [];
    };

    const loadImage = async () => {
      const image = new Image();
      image.src = SIGNATURE_IMAGE;
      await image.decode();
      sourceImage = image;
      resize();
    };

    const draw = (now: number) => {
      const elapsed = (now - startedAt) / 1000;
      const centerX = width / 2;
      const centerY = height / 2;
      const progress = easeOutCubic(clamp(elapsed / 1.15, 0, 1));
      const reveal = clamp(elapsed / 0.35, 0, 1);
      const scatter = 1 - progress;
      const rotateY = scatter * 0.74 + Math.sin(elapsed * 1.1) * 0.035;
      const rotateX = scatter * -0.22 + Math.cos(elapsed * 0.8) * 0.018;
      const cosY = Math.cos(rotateY);
      const sinY = Math.sin(rotateY);
      const cosX = Math.cos(rotateX);
      const sinX = Math.sin(rotateX);

      context.globalCompositeOperation = "source-over";
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, width, height);
      context.globalCompositeOperation = "source-over";

      for (const particle of particles) {
        const turbulence = Math.sin(elapsed * particle.speed + particle.phase) * scatter;
        const x = particle.startX + (particle.targetX - particle.startX) * progress + turbulence * 95;
        const y = particle.startY + (particle.targetY - particle.startY) * progress + Math.cos(particle.phase + elapsed) * scatter * 52;
        const z = particle.startZ + (particle.targetZ - particle.startZ) * progress + Math.sin(particle.phase * 0.7 + elapsed) * scatter * 150;
        const localX = x - centerX;
        const localY = y - centerY;
        const rotatedX = localX * cosY - z * sinY;
        const rotatedZ = localX * sinY + z * cosY;
        const rotatedY = localY * cosX - rotatedZ * sinX;
        const depthZ = localY * sinX + rotatedZ * cosX;
        const perspective = clamp(920 / (920 + depthZ), 0.35, 2.4);
        const screenX = centerX + rotatedX * perspective;
        const screenY = centerY + rotatedY * perspective;
        const shimmer = 0.9 + Math.sin(elapsed * 3 + particle.phase) * 0.1;
        const alpha = reveal * particle.alpha * (0.55 + progress * 0.45) * shimmer;
        const size = particle.size * (0.8 + perspective * 0.32 + scatter * 0.85);

        context.beginPath();
        context.fillStyle = `rgba(${particle.color}, ${alpha})`;
        context.arc(screenX, screenY, size, 0, TAU);
        context.fill();
      }

      animationFrame = window.requestAnimationFrame(draw);
    };

    resize();
    loadImage().catch(() => undefined);
    window.addEventListener("resize", resize);
    animationFrame = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
    };
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <div className={`startup-splash${isHiding ? " is-hiding" : ""}`} role="status" aria-label="Startup animation">
      <canvas ref={canvasRef} />
      <div
        className="startup-splash-caption"
        style={{
          bottom: "clamp(46px, 10vh, 112px)",
          color: "#211917",
          fontSize: "clamp(18px, 2.4vw, 34px)",
          fontWeight: 600,
          left: "50%",
          letterSpacing: 0,
          lineHeight: 1.25,
          opacity: isCaptionVisible && !isHiding ? 1 : 0,
          position: "absolute",
          textAlign: "center",
          transform: `translate(-50%, ${isCaptionVisible && !isHiding ? "0" : "12px"})`,
          transition: "opacity 900ms ease, transform 900ms ease",
          whiteSpace: "nowrap",
          zIndex: 1,
        }}
      >
        为在意的人续航
      </div>
    </div>
  );
}
