import React, { useRef, useEffect } from 'react';
import { Player, PLAYERS_DATA, HIGHLIGHTS, STATS, GEAR_DATA, FIXTURES, NEWS } from '../types';
import { Trophy, Calendar, Eye, Share2, ArrowUpRight, ShoppingBag, Zap, Shield, Play } from 'lucide-react';
import gsap from 'gsap';

// ==========================================
// 1. MANIFESTO WORD-BY-WORD REVEAL COMPONENT
// ==========================================
export function ManifestoSection() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const words = containerRef.current.querySelectorAll('.reveal-word');
    
    // Animate words to emerge from blurred glow to sharp gold focus on screen enter
    gsap.fromTo(words, 
      { opacity: 0.15, filter: 'blur(4px)', y: 15 },
      {
        opacity: 1,
        filter: 'blur(0px)',
        y: 0,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 75%',
          end: 'bottom 40%',
          scrub: 1,
        }
      }
    );
  }, []);

  return (
    <section 
      ref={containerRef}
      className="relative min-h-screen flex flex-col justify-center items-center px-6 py-24 bg-gradient-to-b from-[#0B0D0C] to-[#0E1F16] overflow-hidden"
    >
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-gold/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-pitch/5 blur-[120px] pointer-events-none" />

      <p className="font-sub text-gold tracking-[0.25em] text-sm mb-6 animate-pulse">
        ★ OUR PHILOSOPHY ★
      </p>

      <div className="max-w-4xl text-center">
        <h2 className="font-display text-5xl md:text-7xl lg:text-8xl tracking-tight text-offwhite uppercase mb-12 select-none">
          FORGED IN PRESSURE
        </h2>
        
        <p className="font-sans text-2xl md:text-3xl lg:text-4xl font-light text-offwhite/90 leading-relaxed tracking-tight">
          {`WE BELIEVE THE PITCH IS NOT A CANVAS FOR COMFORT. IT IS A PROVING GROUND OF GRAVITY. EVERY TOUCH IS A DECISION. EVERY SWERVE, A DEFIANCE. UNDER THE STADIUM Spotlight, THE BALL BECOMES OUR CONDUIT TO HISTORY. WE BREATHE UNDER PRESSURE, WE RE-WRITE INDESTRUCTIBLE TRAJECTORIES. WE DO NOT SURRENDER THE MOMENT. WE DOMINATE THE SCOREBOARD.`.split(' ').map((word, i) => (
            <span key={i} className="reveal-word inline-block mr-3 mb-1 font-semibold transition-all select-none">
              {word}
            </span>
          ))}
        </p>
      </div>

      <div className="mt-16 text-warmgrey/45 font-mono text-[10px] tracking-widest uppercase select-none">
        🏆 EST. 2026 / GROUND PROTOCOLS LOCKED
      </div>
    </section>
  );
}

// ==========================================
// 2. FEATURED PLAYER PARALLAX CARD COMPONENT
// ==========================================
interface PlayerCardProps {
  player: Player;
  key?: string | number;
}

export function PlayerCard({ player }: PlayerCardProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLImageElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const numberRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Parallax mouse movements inside the card
    const card = outerRef.current;
    if (!card) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      // Rotate card slightly following cursor
      gsap.to(card, {
        rotateY: x * 0.045,
        rotateX: -y * 0.045,
        duration: 0.45,
        ease: "power2.out"
      });

      // Offset internal layers inside card to make distinct parallax speeds
      if (portraitRef.current) {
        gsap.to(portraitRef.current, {
          x: x * 0.08,
          y: y * 0.08,
          duration: 0.45,
          ease: "power2.out"
        });
      }

      if (textRef.current) {
        gsap.to(textRef.current, {
          x: -x * 0.12,
          y: -y * 0.12,
          duration: 0.45,
          ease: "power2.out"
        });
      }
    };

    const handleMouseLeave = () => {
      // Return everything to neutral
      gsap.to([card, portraitRef.current, textRef.current], {
        x: 0,
        y: 0,
        rotateX: 0,
        rotateY: 0,
        duration: 0.8,
        ease: "power2.out"
      });

      // Flip player number back on Y axis
      if (numberRef.current) {
        gsap.to(numberRef.current, {
          rotateY: 0,
          duration: 0.8,
          ease: "back.out(1.4)"
        });
      }
    };

    const handleMouseEnter = () => {
      // Bounce player number flip
      if (numberRef.current) {
        gsap.to(numberRef.current, {
          rotateY: 180,
          duration: 0.7,
          ease: "back.out(2)"
        });
      }
    };

    card.addEventListener('mousemove', handleMouseMove);
    card.addEventListener('mouseleave', handleMouseLeave);
    card.addEventListener('mouseenter', handleMouseEnter);

    return () => {
      card.removeEventListener('mousemove', handleMouseMove);
      card.removeEventListener('mouseleave', handleMouseLeave);
      card.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, []);

  // Use dynamic color backgrounds for card portraits mapped from Unsplash
  const portraitUrl = player.avatarSeed === 'midfielder' 
    ? 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=600'
    : player.avatarSeed === 'striker'
    ? 'https://images.unsplash.com/photo-1544698310-74ea9d1c8258?auto=format&fit=crop&q=80&w=600'
    : player.avatarSeed === 'defender'
    ? 'https://images.unsplash.com/photo-1518063319789-7217e6706b04?auto=format&fit=crop&q=80&w=600'
    : 'https://images.unsplash.com/photo-1511886929837-354d827aae26?auto=format&fit=crop&q=80&w=600';

  return (
    <div
      ref={outerRef}
      className="interactive-cursor-target relative flex-shrink-0 w-[310px] md:w-[350px] h-[480px] md:h-[520px] bg-white/[0.02] border border-white/10 rounded-2xl overflow-hidden shadow-2xl transition-all duration-300 hover:border-gold/30 hover:bg-white/[0.04] p-6 flex flex-col justify-between"
      style={{
        transformStyle: 'preserve-3d',
        perspective: '1000px'
      }}
    >
      {/* Background radial highlight glow */}
      <div 
        className="absolute inset-0 pointer-events-none transition-opacity duration-500 opacity-60 hover:opacity-100"
        style={{
          background: `radial-gradient(circle at 50% 30%, ${player.bgGlow}, transparent 70%)`
        }}
      />

      {/* 3D Floating Portrait Layer */}
      <div className="absolute inset-0 z-0 overflow-hidden flex items-center justify-center p-6 pointer-events-none">
        <img
          ref={portraitRef}
          src={portraitUrl}
          referrerPolicy="no-referrer"
          alt={player.name}
          className="w-full h-full object-cover filter brightness-50 contrast-125 saturate-50 rounded-lg pointer-events-none scale-105"
        />
        {/* Pitch Green / Gold duotone linear filter overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0C] via-[#0E1F16]/40 to-transparent mix-blend-color" />
      </div>

      {/* TOP DECK HUD DETAILS */}
      <div className="relative z-10 flex justify-between items-start pointer-events-none">
        <div>
          <span className="font-sub text-gold tracking-widest text-xs uppercase bg-gold/10 px-2 py-0.5 rounded border border-gold/10">
            {player.position}
          </span>
          <p className="text-offwhite/40 font-mono text-[9px] mt-1 tracking-wider uppercase">
            {player.club}
          </p>
        </div>

        {/* 3D Rotating player jersey number */}
        <div 
          ref={numberRef}
          style={{ transformStyle: 'preserve-3d' }}
          className="font-display text-4xl text-gold/80 bg-black/40 w-12 h-12 flex items-center justify-center border border-gold/20 rounded-full"
        >
          {player.number}
        </div>
      </div>

      {/* BOTTOM DECK HERO HUD METRICS */}
      <div 
        ref={textRef}
        className="relative z-10 bg-black/50 backdrop-blur-md p-4 rounded-xl border border-white/10 pointer-events-none"
      >
        <h4 className="font-display text-xl md:text-2xl text-offwhite tracking-tight uppercase mb-3">
          {player.name}
        </h4>

        {/* Stat metrics grid */}
        <div className="grid grid-cols-6 gap-2 text-center">
          <div className="bg-white/5 p-1 rounded">
            <p className="text-white/40 font-mono text-[8px] tracking-tight">PAC</p>
            <p className="font-mono text-gold text-xs font-semibold">{player.pace}</p>
          </div>
          <div className="bg-white/5 p-1 rounded">
            <p className="text-white/40 font-mono text-[8px] tracking-tight">SHO</p>
            <p className="font-mono text-gold text-xs font-semibold">{player.shooting}</p>
          </div>
          <div className="bg-white/5 p-1 rounded">
            <p className="text-white/40 font-mono text-[8px] tracking-tight">PAS</p>
            <p className="font-mono text-gold text-xs font-semibold">{player.passing}</p>
          </div>
          <div className="bg-white/5 p-1 rounded">
            <p className="text-white/40 font-mono text-[8px] tracking-tight">DRI</p>
            <p className="font-mono text-gold text-xs font-semibold">{player.dribbling}</p>
          </div>
          <div className="bg-white/5 p-1 rounded">
            <p className="text-white/40 font-mono text-[8px] tracking-tight">DEF</p>
            <p className="font-mono text-gold text-xs font-semibold">{player.defense}</p>
          </div>
          <div className="bg-white/5 p-1 rounded">
            <p className="text-white/40 font-mono text-[8px] tracking-tight">PHY</p>
            <p className="font-mono text-gold text-xs font-semibold">{player.physical}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 3. STATS HUD SECTION COUNTER CONTROLS
// ==========================================
interface StatsSectionProps {
  sectionProgress: number; // Progress from 0 to 1 of active stats section mapping
}

export function StatsHUDSection({ sectionProgress }: StatsSectionProps) {
  return (
    <section className="relative min-h-screen grid-bg flex flex-col justify-center py-28 px-6 overflow-hidden">
      {/* Dynamic spot floodlights in the layout */}
      <div className="absolute top-0 right-10 w-96 h-96 rounded-full bg-gold/5 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-96 h-96 rounded-full bg-pitch/5 blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto w-full relative z-10">
        <div className="mb-14 text-center md:text-left">
          <span className="font-sub text-gold tracking-[0.2em] text-sm block mb-2 uppercase">
            // TELEMETRY PERFORMANCE DATA
          </span>
          <h2 className="font-display text-4xl md:text-6xl text-offwhite tracking-tight uppercase">
            LIVE MATCH HUD STATISTICAL CONTROL
          </h2>
          <p className="text-warmgrey text-sm max-w-xl mt-4 font-sans leading-relaxed">
            Every millimeter of ball displacement and player sprint recorded directly using tactical camera sensors. Scroll up and down to observe real-time state reversals.
          </p>
        </div>

        {/* 2x3 Grid of scoreboard elements */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {STATS.map((stat, idx) => {
            // Compute real-time scroll counting up or down based on ScrollTrigger progress
            const counterValue = Math.round(stat.value * sectionProgress);
            const arcDashOffset = 251 - (251 * sectionProgress * (stat.value / (stat.value > 100 ? 500 : 100)));

            return (
              <div 
                key={stat.label}
                className="bg-white/[0.015] border border-white/10 backdrop-blur-md rounded-2xl p-6 transition-all duration-300 hover:border-gold/25 hover:bg-white/[0.03] flex items-center justify-between"
              >
                <div>
                  <p className="text-white/40 font-mono text-xs tracking-wider mb-2">
                    {stat.label}
                  </p>
                  <p className="font-mono text-4xl md:text-5xl font-bold tracking-tight text-gold">
                    {counterValue}
                    <span className="text-lg font-light text-offwhite/80">{stat.suffix}</span>
                  </p>
                  <p className="text-warmgrey text-xs mt-3 leading-relaxed max-w-[200px]">
                    {stat.desc}
                  </p>
                </div>

                {/* Circular indicator synced with ScrollTrigger progress */}
                <div className="relative w-20 h-20">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    {/* Ring background track */}
                    <circle 
                      cx="50" cy="50" r="40" 
                      className="stroke-white/5 fill-none" 
                      strokeWidth="5" 
                    />
                    {/* Synchronized filling stroke */}
                    <circle 
                      cx="50" cy="50" r="40" 
                      className="stroke-gold fill-none transition-stroke duration-[50ms]" 
                      strokeWidth="5" 
                      strokeDasharray="251"
                      style={{ strokeDashoffset: Math.max(0, arcDashOffset) }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center font-mono text-[9px] text-[#8A8B85]">
                    {Math.round(sectionProgress * 100)}%
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// 4. GEAR SHOWCASE COLOR PICKER PANEL
// ==========================================
interface GearShowcaseProps {
  activeColor: 'gold' | 'green' | 'blue' | 'stealth';
  onChangeColor: (color: 'gold' | 'green' | 'blue' | 'stealth') => void;
}

export function GearShowcase({ activeColor, onChangeColor }: GearShowcaseProps) {
  const specItemsRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!specItemsRef.current) return;
    const items = specItemsRef.current.querySelectorAll('li');
    
    gsap.fromTo(items, 
      { opacity: 0.1, x: -10 },
      {
        opacity: 1,
        x: 0,
        stagger: 0.15,
        duration: 0.8,
        scrollTrigger: {
          trigger: specItemsRef.current,
          start: 'top 80%',
        }
      }
    );
  }, []);

  return (
    <section className="relative min-h-screen flex items-center py-24 px-6 overflow-hidden">
      {/* Background glow highlighting the ball placement */}
      <div 
        className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[550px] h-[550px] rounded-full blur-[140px] pointer-events-none transition-all duration-700"
        style={{
          background: activeColor === 'gold'
            ? 'radial-gradient(circle, rgba(216, 178, 92, 0.08) 0%, transparent 70%)'
            : activeColor === 'green'
            ? 'radial-gradient(circle, rgba(63, 163, 77, 0.08) 0%, transparent 70%)'
            : activeColor === 'blue'
            ? 'radial-gradient(circle, rgba(62, 124, 255, 0.08) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(255, 255, 255, 0.05) 0%, transparent 70%)'
        }}
      />

      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Placeholder placeholder occupying 5 columns for the ThreeJS sphere on the left */}
        <div className="lg:col-span-6 h-[400px] md:h-[500px] relative pointer-events-none">
          {/* Assist prompt helping user to interact with the draggable 3D model */}
          <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1.5 border border-white/15 rounded-lg text-xs font-mono text-gold flex items-center gap-2 pointer-events-auto shadow-xl select-none animate-bounce">
            <Zap className="w-3.5 h-3.5 animate-pulse" />
            <span>DRAG BALL TO INSPECT IN 3D</span>
          </div>
        </div>

        {/* Info card specs panel occupying 6 columns on the right */}
        <div className="lg:col-span-6 relative z-10 flex flex-col justify-center">
          <div className="relative">
            <span className="font-sub text-gold tracking-[0.2em] text-xs block mb-2 uppercase">
              // LABORATORY EDITION SERIES
            </span>
            <div className="flex items-center gap-4 mb-3">
              <h2 className="font-display text-4xl md:text-5xl lg:text-6xl text-offwhite tracking-tight uppercase leading-none">
                {GEAR_DATA.name}
              </h2>
              <span className="bg-gold/15 text-gold border border-gold/30 rounded-full font-mono font-medium text-xs px-3 py-1 mt-1">
                {GEAR_DATA.price}
              </span>
            </div>
            <p className="font-sub text-warmgrey tracking-[0.1em] text-sm mb-6 uppercase">
              {GEAR_DATA.tagline}
            </p>
          </div>

          <p className="text-offwhite/85 text-sm md:text-base leading-relaxed mb-8 max-w-xl font-sans">
            {GEAR_DATA.description}
          </p>

          {/* COLOR SWATCH SELECTOR CARD */}
          <div className="mb-8 bg-white/[0.02] border border-white/10 p-5 rounded-2xl max-w-xl">
            <h4 className="font-mono text-xs text-white/55 tracking-wider uppercase mb-3 block">
              SELECT CASING ANODIZATION
            </h4>
            <div className="flex gap-4">
              {GEAR_DATA.colors.map((color) => {
                const isSelected = activeColor === color.ballColorHex;
                return (
                  <button
                    key={color.name}
                    onClick={() => onChangeColor(color.ballColorHex as any)}
                    className="group flex flex-col items-center focus:outline-none"
                  >
                    <div 
                      className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-300 relative scale-95 hover:scale-105 active:scale-95 ${
                        isSelected ? 'border-gold scale-100 shadow-[0_0_15px_rgba(216,178,92,0.4)]' : 'border-white/10 group-hover:border-white/40'
                      }`}
                      style={{ backgroundColor: color.hex }}
                    >
                      {isSelected && (
                        <div className="w-2.5 h-2.5 bg-[#0B0D0C] rounded-full animate-ping" />
                      )}
                    </div>
                    <span className="text-[9px] font-mono text-[#8A8B85] mt-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                      {color.name.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* HIGH-SPEC PERFORMANCE METRICS */}
          <div>
            <h4 className="font-mono text-xs text-white/55 tracking-wider uppercase mb-3">
              LAB CERTIFIED SPECS
            </h4>
            <ul ref={specItemsRef} className="space-y-2 max-w-xl">
              {GEAR_DATA.specs.map((spec, i) => (
                <li key={i} className="flex items-start gap-2.5 text-xs text-[#8A8B85] font-sans leading-relaxed">
                  <span className="w-1.5 h-1.5 bg-gold rounded-full mt-1.5 flex-shrink-0" />
                  <span>{spec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

// ==========================================
// 5. STADIUM BACKGROUND AMBIENT LAYERS
// ==========================================
export function StadiumAtmosphere() {
  const standsRef = useRef<HTMLDivElement>(null);
  const crowdsRef = useRef<HTMLDivElement>(null);
  const beam1Ref = useRef<HTMLDivElement>(null);
  const beam2Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Independent continuous light intensity flicker
    const tl = gsap.timeline({ repeat: -1, yoyo: true });
    tl.to([beam1Ref.current, beam2Ref.current], {
      opacity: 0.12,
      scaleY: 0.94,
      duration: 'random(0.2, 0.4)',
      ease: "rough({ template: none, strength: 1, points: 20, taper: 'none', randomize: true, clamp: false })"
    });

    // Multi-layered parallax scrolling speeds using simple GSAP timelines
    gsap.to(standsRef.current, {
      yPercent: -22,
      ease: 'none',
      scrollTrigger: {
        trigger: '#stadium-container',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });

    gsap.to(crowdsRef.current, {
      yPercent: -8,
      ease: 'none',
      scrollTrigger: {
        trigger: '#stadium-container',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });
  }, []);

  return (
    <div 
      id="stadium-container"
      className="relative min-h-[140vh] bg-gradient-to-b from-[#0B0D0C] via-[#0E1F16] to-[#0B0D0C] flex flex-col justify-center items-center overflow-hidden"
    >
      {/* BACKGROUND DEPTH STADIUM IMAGE COMPOSITE */}
      <div 
        ref={standsRef}
        className="absolute inset-0 w-full h-[120%] pointer-events-none opacity-20 filter grayscale blur-[1px]"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&q=80&w=1920')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      {/* CROWD FOREGROUND SILHOUETTE COMPOSITE */}
      <div 
        ref={crowdsRef}
        className="absolute inset-x-0 bottom-0 h-1/2 pointer-events-none opacity-40 mix-blend-multiply filter contrast-150 rotate-180"
        style={{
          backgroundImage: 'linear-gradient(to top, #0B0D0C, transparent)',
          zIndex: 1
        }}
      />

      {/* MID-LAYERED SPOTLIGHT BEAMS COMPONENT */}
      <div 
        ref={beam1Ref}
        className="absolute bottom-1/4 left-1/3 w-[350px] h-[550px] bg-gradient-to-t from-gold/25 via-gold/5 to-transparent pointer-events-none origin-bottom opacity-20 transform -rotate-12 blur-[10px]"
        style={{ clipPath: 'polygon(45% 0, 55% 0, 100% 100%, 0 100%)' }}
      />
      <div 
        ref={beam2Ref}
        className="absolute bottom-1/4 right-1/3 w-[450px] h-[650px] bg-gradient-to-t from-gold/25 via-gold/5 to-transparent pointer-events-none origin-bottom opacity-25 transform rotate-6 blur-[8px]"
        style={{ clipPath: 'polygon(40% 0, 60% 0, 100% 100%, 0 100%)' }}
      />

      {/* LAYERS STATEMENT TEXT (AWARDS DECK) */}
      <div className="relative z-10 text-center px-6 max-w-4xl select-none">
        <span className="font-sub text-gold tracking-[0.3em] text-xs block mb-3 uppercase">
          ★ IMMERSIVE STADIUM ATMOSPHERE ★
        </span>
        <h2 className="font-display text-5xl md:text-8xl text-offwhite uppercase tracking-tight leading-none mb-6">
          THE GOLDEN DOME
        </h2>
        <p className="text-offwhite/80 font-sans text-lg md:text-xl leading-relaxed font-light max-w-2xl mx-auto">
          Hear the roar of 65,000 voices bouncing off thermo-insulated canopy sheets. Experience pitch-perfect acoustics and award-winning stadium lighting.
        </p>

        <div className="mt-12 flex flex-wrap justify-center gap-6">
          <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-full px-5 py-2 flex items-center gap-2">
            <Shield className="w-4 h-4 text-gold" style={{ strokeWidth: 1.5 }} />
            <span className="font-mono text-xs text-white/80">ACOUSTIC DOME</span>
          </div>
          <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-full px-5 py-2 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-gold" style={{ strokeWidth: 1.5 }} />
            <span className="font-mono text-xs text-white/80">65,000 CAPACITY</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 6. FIXTURES & SCHEDULE WITH MAGNETIC HOVER
// ==========================================
export function FixturesList() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const rows = containerRef.current.querySelectorAll('.fixture-row');

    gsap.fromTo(rows, 
      { opacity: 0, y: 25 },
      {
        opacity: 1,
        y: 0,
        stagger: 0.12,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 80%',
        }
      }
    );
  }, []);

  // Magnetic bounce hover calculations
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const row = e.currentTarget;
    const rect = row.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    // Translate row slightly toward the cursor with spring factor
    gsap.to(row, {
      x: x * 0.15,
      y: y * 0.25,
      borderColor: 'rgba(216, 178, 92, 0.45)',
      backgroundColor: 'rgba(255, 255, 255, 0.04)',
      duration: 0.35,
      ease: "power2.out"
    });
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const row = e.currentTarget;
    gsap.to(row, {
      x: 0,
      y: 0,
      borderColor: 'rgba(255, 255, 255, 0.1)',
      backgroundColor: 'rgba(255, 255, 255, 0.015)',
      duration: 0.6,
      ease: "power2.out"
    });
  };

  return (
    <section ref={containerRef} className="relative py-28 px-6 min-h-screen flex flex-col justify-center">
      <div className="max-w-5xl mx-auto w-full">
        
        {/* Title HUD block */}
        <div className="mb-14 text-center">
          <span className="font-sub text-gold tracking-[0.25em] text-xs block mb-2 uppercase">
            // CHAMPIONS LEAGUE EXPEDITION
          </span>
          <h2 className="font-display text-4xl md:text-6xl text-offwhite uppercase">
            UPCOMING COUPE MATCHES
          </h2>
          <p className="text-warmgrey text-xs font-mono uppercase tracking-wider mt-2 select-none">
            GRID COORDINATES DEPLOYED — LIVE TICKETS AVAILABLE
          </p>
        </div>

        {/* Matches Rows container */}
        <div className="space-y-4">
          {FIXTURES.map((fixture) => (
            <div
              key={fixture.id}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className="fixture-row interactive-cursor-target bg-white/[0.015] border border-white/10 rounded-2xl p-5 md:p-6 transition-all duration-300 flex flex-col md:flex-row items-center justify-between gap-6"
            >
              {/* Date Column */}
              <div className="flex items-center gap-3 w-full md:w-1/4">
                <Calendar className="w-5 h-5 text-gold flex-shrink-0" style={{ strokeWidth: 1.5 }} />
                <div>
                  <p className="font-mono text-[10px] text-gold tracking-widest leading-none">
                    {fixture.time}
                  </p>
                  <p className="text-xs uppercase text-[#8A8B85] font-semibold mt-1">
                    {fixture.date}
                  </p>
                </div>
              </div>

              {/* Matchup core columns */}
              <div className="flex items-center justify-center gap-4 w-full md:w-2/4">
                <span className="text-2xl" role="img" aria-label="team1">
                  {fixture.homeLogo}
                </span>
                <span className="font-display text-xl md:text-2xl text-offwhite text-right w-24 md:w-32 truncate">
                  {fixture.homeTeam.split(' ')[0]}
                </span>
                <span className="font-sub text-gold font-bold text-sm bg-gold/10 px-3 py-1 rounded">
                  VS
                </span>
                <span className="font-display text-xl md:text-2xl text-offwhite text-left w-24 md:w-32 truncate">
                  {fixture.awayTeam.split(' ')[0]}
                </span>
                <span className="text-2xl" role="img" aria-label="team2">
                  {fixture.awayLogo}
                </span>
              </div>

              {/* Stadium Venue metadata columns */}
              <div className="w-full md:w-1/4 flex flex-col items-center md:items-end">
                <p className="text-[#8A8B85] font-mono text-[10px] uppercase truncate max-w-xs">
                  {fixture.stadium}
                </p>
                <button className="mt-2 text-gold hover:text-white font-mono text-[10px] underline tracking-widest uppercase flex items-center gap-1">
                  SECURE PASS <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>

            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// 7. COMMUNITY & NEWS MASONRY GRID
// ==========================================
export function NewsMasonry() {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!gridRef.current) return;
    const cards = gridRef.current.querySelectorAll('.news-card');

    // Stagger slide news cards up from the viewport on entry
    gsap.fromTo(cards, 
      { opacity: 0, y: 35 },
      {
        opacity: 1,
        y: 0,
        stagger: 0.15,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: gridRef.current,
          start: 'top 85%',
        }
      }
    );
  }, []);

  return (
    <section ref={gridRef} className="relative py-28 px-6 min-h-screen flex flex-col justify-center bg-gradient-to-b from-[#0B0D0C] to-[#0E1F16]">
      <div className="max-w-7xl mx-auto w-full">
        
        {/* Grid title */}
        <div className="mb-14 text-center">
          <span className="font-sub text-gold tracking-[0.25em] text-xs block mb-2 uppercase">
            // EDITORIAL ARCHITECTURE
          </span>
          <h2 className="font-display text-4xl md:text-6xl text-offwhite uppercase">
            PITCH SIDE REPORTS
          </h2>
          <p className="text-warmgrey text-xs font-mono tracking-wider">
            DEEP STUDIES OF SPEED, LEATHER DISPLACEMENS, AND KINEMATICS
          </p>
        </div>

        {/* Grid columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {NEWS.map((item) => (
            <div
              key={item.id}
              className={`news-card interactive-cursor-target bg-white/[0.012] hover:bg-white/[0.024] border border-white/10 rounded-2xl overflow-hidden group transition-all duration-300 hover:border-gold/25 ${
                item.size === 'large' ? 'md:col-span-2' : ''
              }`}
            >
              <div className="relative h-64 md:h-72 overflow-hidden pointer-events-none">
                <img
                  src={item.img}
                  referrerPolicy="no-referrer"
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 brightness-75 contrast-110 saturate-50"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                <span className="absolute top-4 left-4 font-mono text-[9px] text-gold bg-black/60 border border-gold/25 px-2 py-1 rounded">
                  {item.category}
                </span>
                <span className="absolute bottom-4 right-4 font-mono text-[8px] text-white/50 bg-black/55 px-2 py-0.5 rounded">
                  {item.readTime}
                </span>
              </div>

              <div className="p-6">
                <p className="text-white/40 font-mono text-[9px] tracking-wider mb-2">
                  {item.date}
                </p>
                <h3 className="font-display text-xl md:text-2xl text-offwhite group-hover:text-gold transition-colors duration-200">
                  {item.title}
                </h3>
                <p className="text-[#8A8B85] text-xs leading-relaxed mt-3 max-w-xl font-sans">
                  Detailing the technical specifications, aerodynamic assessments, and biomechanical outputs evaluated during match fixtures inside our laboratory.
                </p>
                <button className="mt-4 text-gold hover:text-white font-mono text-[9px] uppercase tracking-widest inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  READ REPORT <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
