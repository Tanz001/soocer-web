import React, { useEffect, useState, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PLAYERS_DATA, HIGHLIGHTS, PLAYERS_DATA as players, Player } from './types';
import { Trophy, ArrowUpRight, ChevronDown, Play, Mail, Globe, Sparkles, Volume2 } from 'lucide-react';

// Components
import CustomCursor from './components/CustomCursor';
import Loader from './components/Loader';
import Football3D from './components/Football3D';
import { ManifestoSection, PlayerCard, StatsHUDSection, GearShowcase, StadiumAtmosphere, FixturesList, NewsMasonry } from './components/Sections';

// Initialize GSAP Core Plugins
gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [isLoaded, setIsLoaded] = useState(false);
  
  // Track currently active section (0 to 9) and scroll metrics to sync standard WebGL sphere properties
  const [activeSection, setActiveSection] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  
  // Active ball configuration (customizable from swatch selectors in Gear Section (Section 5))
  const [activeColor, setActiveColor] = useState<'gold' | 'green' | 'blue' | 'stealth'>('gold');

  // Hero custom scrub scroll state
  const [heroProgress, setHeroProgress] = useState(0);

  // Audio ambient spotlight click
  const audioContextRef = useRef<AudioContext | null>(null);

  // Play a beautiful synthetic premium UI sound when buttons are clicked or colors changed
  const playClickSound = (frequency = 330, type: OscillatorType = 'sine') => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch {
      // Audio auto-play policy blocks may happen, fail silently
    }
  };

  // 1. Lenis + GSAP Smooth Scroll rendering loop wiring
  useEffect(() => {
    if (!isLoaded) return;

    // Standard high-end smooth scroll configurations
    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => 1 - Math.pow(1 - t, 4.2),
      wheelMultiplier: 1.05
    });

    // Synchronize scrolling states with GSAP ScrollTriggers
    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);

    // Coordinate state trackers for all sections
    const sections = document.querySelectorAll('.page-section');
    sections.forEach((sec, idx) => {
      ScrollTrigger.create({
        trigger: sec,
        start: "top 49%",
        end: "bottom 51%",
        onToggle: (self) => {
          if (self.isActive) {
            setActiveSection(idx);
          }
        },
        onUpdate: (self) => {
          if (self.isActive) {
            setScrollProgress(self.progress);
          }
        }
      });
    });

    return () => {
      lenis.destroy();
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, [isLoaded]);

  // Handle hero pinning animations matching specifications
  useEffect(() => {
    if (!isLoaded) return;

    const pinTrigger = ScrollTrigger.create({
      trigger: ".hero-pin-container",
      pin: ".hero-pin-content",
      start: "top top",
      end: "+=220%",
      scrub: 1.2,
      onUpdate: (self) => {
        setHeroProgress(self.progress);
      }
    });

    return () => pinTrigger.kill();
  }, [isLoaded]);

  // Sync hero textual animations with the single scrub timeline
  useEffect(() => {
    if (!isLoaded) return;

    const tl = gsap.timeline({ paused: true });

    // Phase 1 (0 to 30%): Large Anton title sits behind the 3D ball & drifts apart
    tl.to(".hero-title-1 .char-left", { xPercent: -130, opacity: 0, duration: 2.2 })
      .to(".hero-title-1 .char-right", { xPercent: 130, opacity: 0, duration: 2.2 }, "<")
      .to(".hero-title-1", { scale: 0.82, opacity: 0, duration: 2.2 }, "<")

      // Phase 2 (30% to 60%): Secondary front Title text fades and drifts in front of the model
      .fromTo(".hero-title-2", 
        { opacity: 0, yPercent: 40, scale: 0.88, filter: 'blur(6px)' }, 
        { opacity: 1, yPercent: 0, scale: 1, filter: 'blur(0px)', duration: 1.8 }
      )
      .to(".hero-title-2", { opacity: 0, scale: 1.15, filter: 'blur(4px)', duration: 1.6 })

      // Phase 3 (60% to 85%): Slide in jersey description / mini stats box on the right
      .fromTo(".hero-title-3", { opacity: 0, xPercent: -50, filter: 'blur(4px)' }, { opacity: 1, xPercent: 0, filter: 'blur(0px)', duration: 1.8 })
      .fromTo(".hero-stat-box", { opacity: 0, xPercent: 50, filter: 'blur(4px)' }, { opacity: 1, xPercent: 0, filter: 'blur(0px)', duration: 1.8 }, "<")
      .to(".hero-title-3, .hero-stat-box", { opacity: 0, yPercent: -40, duration: 1.6 })

      // Phase 4 (85% to 100%): Scroll Indicator drifts into view center bottom
      .fromTo(".hero-scroll-cue", { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 1.2 });

    // Bind Timeline directly with real-time hero pinning progress
    tl.progress(heroProgress);
  }, [isLoaded, heroProgress]);

  // Horizontal card scrolling trigger panel for Featured Players (Section 3)
  useEffect(() => {
    if (!isLoaded) return;

    const pin = ScrollTrigger.create({
      trigger: ".players-scroll-container",
      pin: ".players-pin-content",
      start: "top top",
      end: "+=150%",
      scrub: 1.1,
      onUpdate: (self) => {
        const track = document.getElementById("player-card-track");
        if (track) {
          const maxScroll = track.scrollWidth - window.innerWidth + 80;
          gsap.set(track, { x: -self.progress * Math.max(0, maxScroll) });
        }
      }
    });

    return () => pin.kill();
  }, [isLoaded]);

  // Match Highlights left-to-right diagonal scanner sliding card reveal (Section 4)
  useEffect(() => {
    if (!isLoaded) return;

    gsap.fromTo(".highlights-overlay-wipe",
      { clipPath: "polygon(0 0, 0 0, 0 100%, 0% 100%)" },
      {
        clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
        scrollTrigger: {
          trigger: ".highlights-container-wrapper",
          start: "top bottom",
          end: "bottom top",
          scrub: 0.8
        }
      }
    );
  }, [isLoaded]);

  // Closing scattered letters layout positioning (Section 10)
  useEffect(() => {
    if (!isLoaded) return;

    const chars = document.querySelectorAll('.scattered-char');
    gsap.fromTo(chars,
      {
        opacity: 0,
        x: () => (Math.random() - 0.5) * 220,
        y: () => (Math.random() - 0.5) * 220,
        rotation: () => (Math.random() - 0.5) * 160,
      },
      {
        opacity: 1,
        x: 0,
        y: 0,
        rotation: 0,
        stagger: 0.015,
        scrollTrigger: {
          trigger: ".footer-scatter-trigger",
          start: "top 80%",
          end: "bottom 75%",
          scrub: 0.8
        }
      }
    );
  }, [isLoaded]);

  // Magnetic interactive effect for Closing footer buttons
  const handleMagneticMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    gsap.to(btn, {
      x: x * 0.35,
      y: y * 0.35,
      scale: 1.05,
      boxShadow: '0 0 25px rgba(216, 178, 92, 0.5)',
      duration: 0.3,
      ease: "power2.out"
    });
  };

  const handleMagneticLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = e.currentTarget;
    gsap.to(btn, {
      x: 0,
      y: 0,
      scale: 1,
      boxShadow: 'none',
      duration: 0.6,
      ease: "power3.out"
    });
  };

  return (
    <>
      {/* Loading intro split door */}
      <Loader onComplete={() => {
        setIsLoaded(true);
        playClickSound(523, 'triangle'); // Play welcoming major tone
      }} />

      {/* Cinematic grid net, spotlight gradient glows, and constant noise film filters */}
      <div className="noise-overlay" />
      <div className="fixed inset-0 net-overlay opacity-30 pointer-events-none z-0" />
      
      {/* Small dot tracking custom cursor */}
      <CustomCursor />

      {/* Background/Foreground full viewport ThreeJS model space renderer */}
      <Football3D 
        scrollProgress={scrollProgress} 
        activeSection={activeSection}
        activeColor={activeColor}
        isLoaded={isLoaded}
      />

      {/* Editorial Section indicator vertical tag left overlay */}
      {isLoaded && (
        <div className="fixed left-6 md:left-10 top-1/2 -translate-y-1/2 -rotate-90 origin-left text-[9px] tracking-[0.45em] font-mono text-gold uppercase select-none pointer-events-none z-50 hidden md:block select-none bg-black/40 backdrop-blur-md px-4 py-2 border border-white/5 rounded-md">
          <span>VOLTA.III / SECTION 0{Math.min(9, activeSection) + 1} OF 10 // SER.XXVI</span>
        </div>
      )}

      {/* Editorial Navigation Pagination Dot tracker on right side */}
      {isLoaded && (
        <div className="fixed right-6 md:right-10 top-1/2 -translate-y-1/2 flex flex-col items-center gap-3.5 z-50 select-none hidden md:flex bg-black/40 backdrop-blur-sm p-3 border border-white/5 rounded-full shadow-[0_4px_30px_rgba(0,0,0,0.8)]">
          {[...Array(10)].map((_, idx) => (
            <button
              key={idx}
              onClick={() => {
                playClickSound(350 + idx * 60, 'sine');
                const targetSec = document.querySelectorAll('.page-section')[idx];
                if (targetSec) {
                  targetSec.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              title={`Section ${idx + 1}`}
              className={`interactive-cursor-target w-2 h-2 rounded-full transition-all duration-300 ${activeSection === idx ? 'bg-gold scale-125 shadow-[0_0_8px_#D8B25C]' : 'bg-white/20 hover:bg-white/60'}`}
            />
          ))}
        </div>
      )}

      {/* Primary Scroll Container holds all 10 cinematic blocks */}
      {isLoaded && (
        <main className="relative z-20 overflow-hidden w-full select-none">
          
          {/* Audio volume utility handle bar in header corner */}
          <div className="fixed top-6 right-6 z-[999] flex items-center gap-2">
            <button 
              onClick={() => playClickSound(392, 'square')}
              className="interactive-cursor-target bg-black/40 backdrop-blur-md px-3 py-1.5 border border-white/10 rounded-full text-[10px] font-mono text-gold flex items-center gap-1.5 hover:border-gold/30 active:scale-95 transition-all shadow-xl"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>TEST UI TONE</span>
            </button>
          </div>

          {/* ==========================================
              SECTION 1: HERO PINNED SEQUENCES
              ========================================== */}
          <section className="page-section hero-pin-container relative h-[300vh] bg-transparent">
            <div className="hero-pin-content h-screen w-full relative flex flex-col justify-between p-6 md:p-12 overflow-hidden">
              
              {/* TOP BRAND DECK - Editorial Theme Nav */}
              <div className="w-full relative z-35 select-none flex items-center justify-between border-b border-white/5 pb-4 pt-1">
                <div className="flex flex-col">
                  <span 
                    onClick={() => {
                      playClickSound(523, 'sine');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-gold font-display text-2xl md:text-3xl tracking-tighter cursor-pointer hover:opacity-85 transition-opacity select-none"
                  >
                    VOLTA.III
                  </span>
                  <span className="text-[#8A8B85] font-mono text-[9px] tracking-[0.2em] uppercase mt-0.5">
                    ESTABLISHED MMXXIV
                  </span>
                </div>
                
                <div className="hidden lg:flex items-center gap-10 text-[10px] text-[#F4F1EA] tracking-[0.25em] font-semibold uppercase">
                  <button 
                    onClick={() => {
                      playClickSound(440, 'sine');
                      document.querySelector('.players-scroll-container')?.scrollIntoView({ behavior: 'smooth' });
                    }} 
                    className="hover:text-gold transition-colors text-[9px] font-semibold tracking-widest cursor-pointer select-none"
                  >
                    EXPERIENCE
                  </button>
                  <button 
                    onClick={() => {
                      playClickSound(480, 'sine');
                      document.getElementById('player-card-track')?.scrollIntoView({ behavior: 'smooth' });
                    }} 
                    className="hover:text-gold transition-colors text-[9px] font-semibold tracking-widest cursor-pointer select-none"
                  >
                    PLAYERS
                  </button>
                  <button 
                    onClick={() => {
                      playClickSound(520, 'sine');
                      document.querySelector('.gear-showcase-section')?.scrollIntoView({ behavior: 'smooth' });
                    }} 
                    className="hover:text-gold transition-colors text-[9px] font-semibold tracking-widest cursor-pointer select-none"
                  >
                    GEAR
                  </button>
                  <button 
                    onClick={() => {
                      playClickSound(580, 'sine');
                      document.querySelector('.news-masonry-section')?.scrollIntoView({ behavior: 'smooth' });
                    }} 
                    className="hover:text-gold transition-colors text-[9px] font-semibold tracking-widest cursor-pointer select-none"
                  >
                    REST ARCHIVE
                  </button>
                </div>

                <div className="flex items-center gap-4">
                  <div className="bg-white/5 border border-white/10 px-3 py-1.5 rounded text-[10px] font-mono text-[#8A8B85] flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-gold rounded-full animate-ping" />
                    <span>3D ACTIVE</span>
                  </div>
                  <div className="w-10 h-[1px] bg-gold opacity-50 hidden sm:block"></div>
                </div>
              </div>

              {/* CENTER CORE: THREE DYNAMIC PHASES TEXT LAYERS (RENDER BACKGROUND LAYER) */}
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none z-0">
                {/* Phase 1 Overlay Text Title */}
                <div className="hero-title-1 font-display text-7xl sm:text-8xl md:text-9xl lg:text-[11rem] leading-none text-offwhite uppercase tracking-tighter flex items-center gap-4 text-center select-none">
                  <span className="char-left inline-block block">BEYOND</span>
                  <span className="char-right inline-block block text-transparent stroke-text">DEFIANCE</span>
                </div>

                {/* Phase 2 Overlay Text Title */}
                <div className="hero-title-2 absolute font-display text-6xl md:text-8xl lg:text-9xl uppercase leading-tight tracking-tight text-gold/90 text-center select-none pointer-events-none">
                  <h2>AERO SPEED</h2>
                  <h3 className="text-white">MORPHS GEAR</h3>
                </div>

                {/* Phase 3 Description Stats Deck */}
                <div className="absolute inset-x-0 max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-8 items-center justify-between">
                  <div className="hero-title-3 md:col-span-5 text-left select-none">
                    <span className="font-sub text-gold tracking-widest text-xs uppercase bg-gold/15 px-2 py-0.5 rounded border border-gold/15">
                      DESIGN CORE INTEGRAL
                    </span>
                    <h2 className="font-display text-4xl md:text-5xl lg:text-6xl text-offwhite uppercase mt-3 leading-none tracking-tight">
                      THERMOBONDED SHELL
                    </h2>
                    <p className="text-warmgrey text-xs font-mono tracking-widest uppercase mt-4 block">
                      STITCH-FREE MICRO COUPLING METRICS
                    </p>
                  </div>

                  <div className="hero-stat-box md:col-start-9 md:col-span-4 bg-black/45 backdrop-blur-md p-6 border border-white/10 rounded-2xl flex flex-col justify-center text-right shadow-2xl">
                    <p className="text-[#8A8B85] font-mono text-[10px] tracking-wider mb-2 uppercase">
                      🔬 KINETIC OUTPUT RATIO
                    </p>
                    <p className="font-mono text-4xl md:text-5xl text-gold font-bold">
                      93.8% <span className="text-xs text-[#8A8B85]">EFF</span>
                    </p>
                    <p className="text-white/70 text-xs leading-relaxed mt-3">
                      Decreasing aerodynamic surface tension drag coefficients during forward projectile spins.
                    </p>
                  </div>
                </div>
              </div>

              {/* BOTTOM CUE SCROLL LABELS */}
              <div className="hero-scroll-cue w-full flex flex-col items-center justify-center opacity-0 relative z-30 mb-4 select-none">
                <p className="font-mono text-[10px] tracking-[0.2em] text-[#8A8B85] uppercase">
                  DRIVE ROTATION INDEX SCROLLING DOWN
                </p>
                <ChevronDown className="w-5 h-5 text-gold animate-bounce mt-2" />
              </div>

            </div>
          </section>

          {/* ==========================================
              SECTION 2: MANIFESTO WORD REVEAL
              ========================================== */}
          <div className="page-section">
            <ManifestoSection />
          </div>

          {/* ==========================================
              SECTION 3: FEATURED PLAYERS HORIZONTAL SCROLL
              ========================================== */}
          <section className="page-section players-scroll-container h-[200vh] bg-[#0E1F16]/40">
            <div className="players-pin-content h-screen w-full relative flex flex-col justify-center overflow-hidden py-14">
              
              {/* Header Titles */}
              <div className="max-w-7xl mx-auto w-full px-6 flex justify-between items-end mb-12 relative z-10">
                <div>
                  <span className="font-sub text-gold tracking-widest text-xs uppercase">
                    // ELITE SPORT REPRESENTATION
                  </span>
                  <h2 className="font-display text-4xl md:text-6xl text-offwhite uppercase mt-1">
                    FEATURED GRID ROSTER
                  </h2>
                </div>
                <p className="text-warmgrey font-mono text-[9px] uppercase tracking-wider hidden md:block select-none">
                  SWIPE OR SCROLL DOWN TO TRANSLATE THE STRIP ►
                </p>
              </div>

              {/* Horizontal sliding player track track list */}
              <div className="w-full overflow-hidden relative z-10 flex items-center">
                <div 
                  id="player-card-track"
                  className="card-track flex gap-6 px-6 md:px-24 select-none will-change-transform"
                >
                  {PLAYERS_DATA.map((player) => (
                    <PlayerCard key={player.id} player={player} />
                  ))}
                  
                  {/* Ending quote card */}
                  <div className="flex-shrink-0 w-[280px] md:w-[320px] h-[480px] md:h-[520px] bg-gold/5 border border-gold/15 rounded-2xl p-8 flex flex-col justify-between text-left select-none relative overflow-hidden group hover:border-gold/30 transition-all">
                    <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-48 h-48 bg-gold/10 rounded-full blur-[80px]" />
                    <Trophy className="w-10 h-10 text-gold shadow-2xl animate-pulse" style={{ strokeWidth: 1 }} />
                    <div>
                      <h3 className="font-display text-3xl text-offwhite uppercase leading-none mb-4">
                        READY TO BE RECRUITED FOR GLORY
                      </h3>
                      <p className="text-warmgrey text-xs leading-relaxed font-sans mb-6">
                        We deploy statistical athletes designed specifically for multi-tier stadium systems.
                      </p>
                      <button 
                        onClick={() => playClickSound(659, 'sine')}
                        className="interactive-cursor-target bg-gold text-base tracking-widest py-3 px-5 text-center text-xs font-mono uppercase font-semibold text-black rounded hover:bg-white transition-colors flex items-center gap-2"
                      >
                        JOIN ROSTER <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                </div>
              </div>

            </div>
          </section>

          {/* ==========================================
              SECTION 4: MATCH HIGHLIGHTS VIDEO PARALLAX
              ========================================== */}
          <section className="page-section highlights-container-wrapper relative py-28 px-6 overflow-hidden flex flex-col justify-center min-h-screen">
            <div className="absolute top-1/4 right-0 w-80 h-80 rounded-full bg-blue/5 blur-[100px] pointer-events-none" />

            <div className="max-w-6xl mx-auto w-full relative z-10">
              <div className="mb-14">
                <span className="font-sub text-gold tracking-widest text-xs uppercase block mb-1">
                  // LIVE MOMENTS BROADCASTS
                </span>
                <h2 className="font-display text-4xl md:text-6xl text-offwhite uppercase leading-none tracking-tight">
                  MATCH STAT RECORDINGS
                </h2>
              </div>

              {/* Parallax Card scanner grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                
                {/* Visual Video Card taking 7 columns */}
                <div className="lg:col-span-7 relative h-[380px] md:h-[460px] rounded-2xl overflow-hidden border border-white/10 shadow-2xl group flex-shrink-0">
                  {/* Background poster image */}
                  <img
                    src={HIGHLIGHTS[0].poster}
                    referrerPolicy="no-referrer"
                    alt="Derby Match Poster"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 filter brightness-40 contrast-125 saturate-50"
                  />

                  {/* Synced sweep overlay card reveal */}
                  <div className="highlights-overlay-wipe absolute inset-0 bg-gold/10 pointer-events-none transition-all" />

                  {/* Gradient vignettes */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0C] via-black/20 to-transparent" />

                  {/* Embedded Hud controls */}
                  <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end relative z-10 select-none">
                    <div>
                      <span className="bg-red-500 text-white font-mono font-bold text-[8px] tracking-widest uppercase px-2 py-0.5 rounded flex items-center gap-1 inline-flex mb-3">
                        <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                        LIVE
                      </span>
                      <p className="text-[#8A8B85] font-mono text-[9px] tracking-widest">
                        {HIGHLIGHTS[0].opponents}
                      </p>
                      <h4 className="font-display text-2xl text-offwhite uppercase tracking-tight mt-1 leading-none">
                        {HIGHLIGHTS[0].title}
                      </h4>
                    </div>

                    <button 
                      onClick={() => playClickSound(440, 'triangle')}
                      className="interactive-cursor-target bg-gold text-black w-14 h-14 flex items-center justify-center rounded-full shadow-[0_0_20px_rgba(216,178,92,0.4)] hover:bg-white hover:scale-105 active:scale-95 transition-all text-center"
                    >
                      <Play className="w-6 h-6 fill-black ml-1" />
                    </button>
                  </div>
                </div>

                {/* Additional Sidebar Highlight listings taking 5 columns */}
                <div className="lg:col-span-5 flex flex-col gap-4">
                  <h4 className="font-mono text-xs text-white/40 tracking-wider mb-2">
                    RECENT REELS DATABASE
                  </h4>

                  {HIGHLIGHTS.slice(1).map((hl) => (
                    <div
                      key={hl.id}
                      className="interactive-cursor-target bg-white/[0.015] hover:bg-white/[0.03] border border-white/5 rounded-xl p-4 flex items-center gap-4 group transition-colors cursor-pointer"
                    >
                      <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 relative">
                        <img
                          src={hl.poster}
                          referrerPolicy="no-referrer"
                          alt={hl.title}
                          className="w-full h-full object-cover filter brightness-75 contrast-125 saturate-50 pointer-events-none"
                        />
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                          <Play className="w-4 h-4 text-gold fill-gold" />
                        </div>
                      </div>

                      <div className="flex-grow select-none">
                        <span className="text-gold font-mono text-[8px] tracking-[0.15em]">
                          {hl.timestamp}
                        </span>
                        <h5 className="font-display text-lg text-offwhite uppercase group-hover:text-gold transition-colors truncate max-w-[200px]">
                          {hl.title}
                        </h5>
                        <p className="text-warmgrey text-[10px] truncate max-w-[220px]">
                          {hl.subtitle}
                        </p>
                      </div>

                      <span className="font-mono text-[9px] text-[#8A8B85] self-start mt-1">
                        {hl.duration}
                      </span>
                    </div>
                  ))}
                </div>

              </div>
            </div>
          </section>

          {/* ==========================================
              SECTION 5: STATS HUD SCOREBOARD COUNTER
              ========================================== */}
          <div className="page-section">
            <StatsHUDSection sectionProgress={scrollProgress} />
          </div>

          {/* ==========================================
              SECTION 6: GEAR SHOWCASE MODEL SWAPPING
              ========================================== */}
          <div className="page-section">
            <GearShowcase 
              activeColor={activeColor} 
              onChangeColor={(col) => {
                setActiveColor(col);
                playClickSound(587, 'sine'); // Medium pleasant tone
              }} 
            />
          </div>

          {/* ==========================================
              SECTION 7: STADIUM ATMOSPHERE FLICKERING BEAMS
              ========================================== */}
          <div className="page-section">
            <StadiumAtmosphere />
          </div>

          {/* ==========================================
              SECTION 8: FIXTURES LISTING
              ========================================== */}
          <div className="page-section">
            <FixturesList />
          </div>

          {/* ==========================================
              SECTION 9: NEWS MASONRY GRID
              ========================================== */}
          <div className="page-section">
            <NewsMasonry />
          </div>

          {/* ==========================================
              SECTION 10: CLOSING CTA / FOOTER (SCATTER SYSTEM AT LEFTOVER HEADING)
              ========================================== */}
          <section className="page-section footer-scatter-trigger relative min-h-screen flex flex-col justify-between p-6 md:p-12 overflow-hidden bg-black grid-bg">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full bg-gold/5 blur-[150px] pointer-events-none" />

            {/* Dummy spacing element */}
            <div />

            {/* Scatter Headline core block */}
            <div className="text-center max-w-5xl mx-auto py-14 select-none">
              <span className="font-sub text-gold tracking-[0.3em] text-xs block mb-4 uppercase">
                ★ THE STADIUM GATES ARE READY ★
              </span>

              {/* Custom modular letter scattered word reveal */}
              <h2 className="font-display text-5xl sm:text-7xl md:text-8xl lg:text-9xl text-offwhite leading-none tracking-tighter uppercase mb-10">
                {"CHAMPIONS RISE".split('').map((char, index) => {
                  if (char === ' ') return <span key={index} className="inline-block w-6 md:w-10" />;
                  return (
                    <span
                      key={index}
                      className="scattered-char inline-block will-change-transform"
                    >
                      {char}
                    </span>
                  );
                })}
              </h2>

              <p className="text-warmgrey text-xs md:text-sm max-w-xl mx-auto leading-relaxed mb-10 font-sans">
                Join our championship roster ecosystem. Claim exclusive match access, pre-launch physical ball drops, and complete telemetry statistics tracking dashboards.
              </p>

              {/* Magnetic Button Call to action */}
              <button
                onMouseMove={handleMagneticMove}
                onMouseLeave={handleMagneticLeave}
                onClick={() => playClickSound(880, 'sine')} // High triumphant tone on submit!
                className="interactive-cursor-target relative bg-gold text-[#0B0D0C] border border-gold font-mono font-black text-xs md:text-sm tracking-widest py-4 px-10 uppercase rounded shadow-[0_0_15px_rgba(216,178,92,0.354)]"
              >
                SECURE APEX MEMBER PASS
              </button>
            </div>

            {/* FOOTER METADATA LINKS DECK */}
            <div className="border-t border-white/10 pt-8 mt-12 w-full relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="text-center md:text-left">
                <p className="text-[#8A8B85] font-mono text-[9px] tracking-wider uppercase">
                  🏆 THE APEX CHAMPIONS COUPE — EST. 2026
                </p>
                <p className="text-[#8A8B85]/40 font-mono text-[8px] tracking-widest uppercase mt-0.5">
                  ALL PHYSICS ENGINES PRODUCED UNDER EXPERIMENTAL SYSTEM LICENSE
                </p>
              </div>

              <div className="flex gap-6 text-[#8A8B85] font-mono text-[9px] uppercase tracking-wider">
                <a href="#" className="interactive-cursor-target hover:text-gold transition-colors flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" /> SUPPORT
                </a>
                <a href="#" className="interactive-cursor-target hover:text-gold transition-colors flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5" /> DIRECTORY
                </a>
                <a href="#" className="interactive-cursor-target hover:text-gold transition-colors flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> CREDITS
                </a>
              </div>
            </div>

          </section>

        </main>
      )}
    </>
  );
}
