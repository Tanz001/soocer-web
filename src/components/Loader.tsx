import { useEffect, useState, useRef } from 'react';
import gsap from 'gsap';

interface LoaderProps {
  onComplete: () => void;
}

const INSIGHTS = [
  "PRELOADING CINEMATIC ENVIRONMENT...",
  "STITCHING SYNTHETIC LEATHER PANELS...",
  "HEATING FLOODLIGHT FILAMENTS...",
  "DRAFTING CHAMPIONS LINEUP HUD...",
  "TUNING KINETIC REBOUND METRIC...",
  "PITCH CO-ORDINATES LOCKED...",
];

export default function Loader({ onComplete }: LoaderProps) {
  const [progress, setProgress] = useState(0);
  const [quote, setQuote] = useState(INSIGHTS[0]);
  const loaderRef = useRef<HTMLDivElement>(null);
  const leftDoorRef = useRef<HTMLDivElement>(null);
  const rightDoorRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Increment loading quotes
    let quoteIdx = 0;
    const quoteInterval = setInterval(() => {
      quoteIdx = (quoteIdx + 1) % INSIGHTS.length;
      setQuote(INSIGHTS[quoteIdx]);
    }, 800);

    // Simulate loader progress
    const duration = 2400; // ms
    let startTime = Date.now();

    const updateProgress = () => {
      const elapsed = Date.now() - startTime;
      const calculated = Math.min(100, Math.floor((elapsed / duration) * 100));
      
      setProgress(calculated);
      
      if (calculated < 100) {
        requestAnimationFrame(updateProgress);
      } else {
        clearInterval(quoteInterval);
        triggerExitAnimation();
      }
    };

    requestAnimationFrame(updateProgress);

    return () => {
      clearInterval(quoteInterval);
    };
  }, []);

  const triggerExitAnimation = () => {
    const tl = gsap.timeline({
      onComplete: onComplete
    });

    // Fade out text elements first
    tl.to(contentRef.current, {
      opacity: 0,
      y: -30,
      duration: 0.5,
      ease: "power2.inOut"
    });

    // Split split-door screens apart (left slides left, right slides right, clip or move)
    tl.to(leftDoorRef.current, {
      xPercent: -100,
      duration: 0.9,
      ease: "power3.inOut"
    }, "-=0.2");

    tl.to(rightDoorRef.current, {
      xPercent: 100,
      duration: 0.9,
      ease: "power3.inOut"
    }, "<");

    tl.to(loaderRef.current, {
      pointerEvents: "none",
      opacity: 0,
      duration: 0.2
    });
  };

  return (
    <div
      ref={loaderRef}
      className="fixed inset-0 z-[9999] flex overflow-hidden font-sans select-none"
    >
      {/* Split Screens (Left and Right) */}
      <div
        ref={leftDoorRef}
        className="absolute top-0 left-0 w-1/2 h-full bg-[#0B0D0C] border-r border-gold/10 flex items-center justify-end"
      />
      <div
        ref={rightDoorRef}
        className="absolute top-0 right-0 w-1/2 h-full bg-[#0B0D0C] border-l border-gold/10 flex items-center justify-start"
      />

      {/* Floating Interactive Loading Elements centered */}
      <div
        ref={contentRef}
        className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-10"
      >
        {/* Wireframe rotating football icon */}
        <div className="relative w-20 h-20 mb-8 flex items-center justify-center">
          {/* Wireframe glowing soccer ring */}
          <div className="absolute w-16 h-16 border-2 border-gold/20 rounded-full animate-pulse" />
          <svg
            className="w-14 h-14 text-gold animate-[spin_4s_linear_infinite]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            <path d="M2 12h20" />
            <path d="M12 2v20" />
          </svg>
        </div>

        {/* Brand Kicker */}
        <p className="text-gold font-sub tracking-[0.2em] text-sm mb-2">
          THE CHAMPIONS COUPE
        </p>

        {/* Loading Title */}
        <h2 className="text-offwhite font-display text-4xl md:text-5xl tracking-tight leading-none mb-6">
          PRE-MATCH GENERATION
        </h2>

        {/* Insights Loop */}
        <p className="text-warmgrey font-mono text-xs tracking-wider uppercase h-6 mb-4 max-w-sm px-4">
          {quote}
        </p>

        {/* Percentage Counter */}
        <p className="text-gold font-mono text-5xl font-light tracking-tight mb-8">
          {progress}<span className="text-xs text-warmgrey">%</span>
        </p>

        {/* Progress bar */}
        <div className="w-64 h-[2px] bg-white/5 rounded-full overflow-hidden relative">
          <div
            className="h-full bg-gold transition-all duration-75 ease-out rounded-full shadow-[0_0_10px_rgba(216,178,92,0.8)]"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="text-warmgrey/40 font-mono text-[9px] mt-12 tracking-widest uppercase">
          STADIUM LEVEL ARCHITECTURE — EST 2026
        </p>
      </div>
    </div>
  );
}
