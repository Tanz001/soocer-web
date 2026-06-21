import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

interface Football3DProps {
  scrollProgress: number; // 0 to 1 across the whole scroll
  activeSection: number;  // 0 to 9 representing the 10 sections
  activeColor: 'gold' | 'green' | 'blue' | 'stealth';
  isLoaded: boolean;
}

export default function Football3D({ scrollProgress, activeSection, activeColor, isLoaded }: Football3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Keep refs for standard Three variables so we can animate them easily
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const sphereRef = useRef<THREE.Mesh | null>(null);
  const mainLightRef = useRef<THREE.SpotLight | null>(null);
  const rimLightRef = useRef<THREE.SpotLight | null>(null);
  const ambientLightRef = useRef<THREE.AmbientLight | null>(null);
  const groupRef = useRef<THREE.Group | null>(null);

  // User click-and-drag rotation interaction state
  const isDragging = useRef(false);
  const previousPointer = useRef({ x: 0, y: 0 });
  const dragVelocity = useRef({ x: 0, y: 0 });
  const baseRotation = useRef({ x: 0.3, y: 0.5 });

  // Store pre-generated textures for smooth color swapping
  const texturesRef = useRef<{
    [key: string]: { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } | null;
  }>({
    gold: null,
    green: null,
    blue: null,
    stealth: null,
  });

  // 1. Procedural Texture Generator
  const generateTexture = (theme: 'gold' | 'green' | 'blue' | 'stealth', isBump: boolean): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Background base fills
    if (isBump) {
      ctx.fillStyle = '#808080'; // Neutral midpoint grey for bump map
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      if (theme === 'gold') {
        ctx.fillStyle = '#0a0d0c'; // Near black charcoal
      } else if (theme === 'green') {
        ctx.fillStyle = '#091c11'; // Deep green pitch
      } else if (theme === 'blue') {
        ctx.fillStyle = '#0a1628'; // Cosmic deep blue
      } else {
        ctx.fillStyle = '#111111'; // Stealth matte noir
      }
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Geometry parameters to draw tiled panel hexes
    const hexRadius = 40;
    const hSpacing = hexRadius * 1.5;
    const vSpacing = hexRadius * Math.sqrt(3);

    for (let x = -hexRadius; x < canvas.width + hexRadius * 2; x += hSpacing) {
      const col = Math.round(x / hSpacing);
      for (let y = -hexRadius; y < canvas.height + hexRadius * 2; y += vSpacing) {
        let yc = y;
        if (col % 2 === 1) {
          yc += vSpacing / 2;
        }

        // Draw hexagon boundary
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const angle = (i * Math.PI) / 3;
          const px = x + hexRadius * Math.cos(angle);
          const py = yc + hexRadius * Math.sin(angle);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();

        if (isBump) {
          // Inner panel raised (whites/high), panel edges depressed (black/groove)
          ctx.strokeStyle = '#000000';
          ctx.lineWidth = 6;
          ctx.fillStyle = '#666666';
          ctx.fill();
          ctx.stroke();

          // Sub-border structure to simulate convex padding of the leather panels
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const angle = (i * Math.PI) / 3;
            const px = x + (hexRadius - 5) * Math.cos(angle);
            const py = yc + (hexRadius - 5) * Math.sin(angle);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fillStyle = '#dcdcdc';
          ctx.fill();
        } else {
          // Albedo styling mapping
          ctx.strokeStyle = theme === 'stealth' ? '#181818' : '#D8B25C22';
          ctx.lineWidth = 1;

          const isAccentPanel = (col + Math.round(yc / vSpacing)) % 3 === 0;

          if (isAccentPanel) {
            if (theme === 'gold') ctx.fillStyle = '#D8B25C1a';
            else if (theme === 'green') ctx.fillStyle = '#1c3d25';
            else if (theme === 'blue') ctx.fillStyle = '#182b4f';
            else ctx.fillStyle = '#080808';
          } else {
            ctx.fillStyle = '#131514'; // base matte leather face
          }
          ctx.fill();
          ctx.stroke();

          // Stitching alignment lines on panel boundaries
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const angle = (i * Math.PI) / 3;
            const px = x + (hexRadius - 2) * Math.cos(angle);
            const py = yc + (hexRadius - 2) * Math.sin(angle);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.setLineDash([2, 5]);
          ctx.strokeStyle = theme === 'stealth' ? '#252525' : '#D8B25C';
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.setLineDash([]); // Reset dash for subsequent drawing
        }
      }
    }

    // Embed Luxury brand text layers in Albedo map
    if (!isBump) {
      // Draw professional branding logo labels on ball
      ctx.fillStyle = theme === 'stealth' ? '#333333' : '#D8B25C';
      ctx.textAlign = 'center';
      
      // Draw centered brand emblems
      ctx.font = '900 24px "Anton", sans-serif';
      ctx.fillText('AIR-CARBON', canvas.width / 2, canvas.height / 3 + 10);
      
      ctx.font = '10px "Space Grotesk", sans-serif';
      ctx.fillText('★ FORGED IN PRESSURE — THERMOBONDED C26 ★', canvas.width / 2, canvas.height / 3 + 32);

      // Bottom hemisphere branding
      ctx.font = '900 22px "Anton", sans-serif';
      ctx.fillText('CHAMPIONS COUPE', canvas.width / 2, (canvas.height * 2) / 3);
      
      ctx.font = '900 11px "Space Grotesk", sans-serif';
      ctx.fillText('AERODYNAMICS LABORATORY', canvas.width / 2, (canvas.height * 2) / 3 + 22);
    }

    // Apply granular leather pore noise
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const noise = (Math.random() - 0.5) * (isBump ? 12 : 6);
      data[i] = Math.min(255, Math.max(0, data[i] + noise));
      data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise));
      data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise));
    }
    ctx.putImageData(imgData, 0, 0);

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  };

  // 2. Initial Setup
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    // Create scene and camera
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 6.2;
    cameraRef.current = camera;

    // Create webGL renderer with pristine anti-aliasing and shadow qualities
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    rendererRef.current = renderer;

    // Generate and cache textures so switching color swatches doesn't hit performance
    const themes: ('gold' | 'green' | 'blue' | 'stealth')[] = ['gold', 'green', 'blue', 'stealth'];
    themes.forEach((t) => {
      texturesRef.current[t] = {
        map: generateTexture(t, false),
        bump: generateTexture(t, true),
      };
    });

    // Create a Three Group to isolate positional animations and rotation pivots cleanly
    const group = new THREE.Group();
    scene.add(group);
    groupRef.current = group;

    // Create High-subdivision Sphere Geometry representing our football mesh
    const geometry = new THREE.SphereGeometry(1.85, 64, 64);

    // Initial Active Texture Set
    const initialTextures = texturesRef.current[activeColor] || texturesRef.current['gold']!;

    // High fidelity physical material reflecting gold luster and deep synthetic leather contours
    const material = new THREE.MeshStandardMaterial({
      map: initialTextures.map,
      bumpMap: initialTextures.bump,
      bumpScale: 0.038,
      roughness: 0.28,
      metalness: 0.62,
    });

    const sphere = new THREE.Mesh(geometry, material);
    sphere.rotation.x = baseRotation.current.x;
    sphere.rotation.y = baseRotation.current.y;
    group.add(sphere);
    sphereRef.current = sphere;

    // 3. SET LIGHTINGS (Cinematic floodlight beams)
    // Ambient light - representing glow off stadium grassroots
    const ambientLight = new THREE.AmbientLight('#ffffff', 0.24);
    scene.add(ambientLight);
    ambientLightRef.current = ambientLight;

    // Key front light: Cool floodlight spotlight
    const mainLight = new THREE.SpotLight('#EBF3FF', 12, 20, Math.PI / 4, 0.4, 0.8);
    mainLight.position.set(4, 5, 6);
    mainLight.lookAt(0, 0, 0);
    scene.add(mainLight);
    mainLightRef.current = mainLight;

    // Rim Highlight Light: Warm luxury gold glow outlining back-stitches of the ball
    const rimLight = new THREE.SpotLight('#D8B25C', 22, 16, Math.PI / 3, 0.3, 0.5);
    rimLight.position.set(-5, 4, -5);
    rimLight.lookAt(0, 0, 0);
    scene.add(rimLight);
    rimLightRef.current = rimLight;

    // 4. Animation loop
    let lastTime = 0;
    let requestFrameId = 0;

    const animate = (time: number) => {
      const delta = (time - lastTime) / 1000;
      lastTime = time;

      if (sphere) {
        // Subtle constant floating tilt rotation (idle rotation) when user is not dragging
        if (!isDragging.current) {
          sphere.rotation.y += 0.0035;
          sphere.rotation.x += 0.0008;

          // Apply pointer drag friction decay
          baseRotation.current.y += dragVelocity.current.y * 0.95;
          baseRotation.current.x += dragVelocity.current.x * 0.95;
          dragVelocity.current.x *= 0.92;
          dragVelocity.current.y *= 0.92;

          sphere.rotation.x += dragVelocity.current.x;
          sphere.rotation.y += dragVelocity.current.y;
        } else {
          // While dragging, damp velocity transfer
          dragVelocity.current.x *= 0.85;
          dragVelocity.current.y *= 0.85;
        }
      }

      renderer.render(scene, camera);
      requestFrameId = requestAnimationFrame(animate);
    };

    requestFrameId = requestAnimationFrame(animate);

    // Resize Handler with debounce protection
    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;

      rendererRef.current.setSize(w, h);
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(requestFrameId);
      window.removeEventListener('resize', handleResize);
      geometry.dispose();
      material.dispose();
      // Dispose pregenerated textures safely
      themes.forEach((t) => {
        const cached = texturesRef.current[t];
        if (cached) {
          cached.map.dispose();
          cached.bump.dispose();
        }
      });
      renderer.dispose();
    };
  }, []);

  // 5. COLOR SCHEME UPDATOR & Tactile scale pulse when selected
  useEffect(() => {
    if (!sphereRef.current || !isLoaded) return;

    const targetTextures = texturesRef.current[activeColor];
    if (targetTextures) {
      const material = sphereRef.current.material as THREE.MeshStandardMaterial;

      // Soft GSAP tactile contraction pulse mirroring ball impact elastic bounce
      gsap.fromTo(
        sphereRef.current.scale,
        { x: 0.88, y: 0.88, z: 0.88 },
        {
          x: 1,
          y: 1,
          z: 1,
          duration: 0.72,
          ease: "back.out(1.8)",
        }
      );

      // Animate material physical traits to mimic texture properties changing
      material.map = targetTextures.map;
      material.bumpMap = targetTextures.bump;
      material.needsUpdate = true;

      // Shift lighting color slightly to complement product variants
      if (mainLightRef.current && rimLightRef.current && ambientLightRef.current) {
        let keyDest = '#EBF3FF';
        let rimDest = '#D8B25C';
        let ambientDest = '#ffffff';

        if (activeColor === 'green') {
          keyDest = '#E6FFF0';
          rimDest = '#3FA34D';
          ambientDest = '#eefdf4';
        } else if (activeColor === 'blue') {
          keyDest = '#EAF3FF';
          rimDest = '#3E7CFF';
          ambientDest = '#f0f5ff';
        } else if (activeColor === 'stealth') {
          keyDest = '#ffffff';
          rimDest = '#555555';
          ambientDest = '#444444';
        }

        gsap.to(mainLightRef.current.color, { ...THREE.Color.prototype, ...new THREE.Color(keyDest), duration: 0.6 });
        gsap.to(rimLightRef.current.color, { ...THREE.Color.prototype, ...new THREE.Color(rimDest), duration: 0.6 });
        gsap.to(ambientLightRef.current.color, { ...THREE.Color.prototype, ...new THREE.Color(ambientDest), duration: 0.6 });
      }
    }
  }, [activeColor, isLoaded]);

  // 6. SCROLL INTERPOLATOR (The critical layout placement calculations!)
  useEffect(() => {
    if (!groupRef.current || !cameraRef.current || !mainLightRef.current) return;

    // Apply viewport position transform matrix driven by current section progress
    // Hero pinning phases translates standard coordinates beautifully:
    const targetScale = { val: 1 };
    const targetPos = { x: 0, y: 0, z: 0 };
    const targetRot = { x: 0, y: 0 };

    // Set layout parameters based on active programmatic section blocks
    if (activeSection === 0) {
      // HERO section - Pinned centered and massive
      targetScale.val = 1.35;
      targetPos.x = 0;
      targetPos.y = -0.15;
      targetPos.z = 0;
      
      // Interpolate rotational angle as progress occurs inside Hero Section
      targetRot.y = scrollProgress * Math.PI * 1.5;
    } 
    else if (activeSection === 1) {
      // MANIFESTO section - Drifts background translucent layout and slower
      targetScale.val = 1.6;
      targetPos.x = -1.5;
      targetPos.y = 0.2;
      targetPos.z = -1.5;
    } 
    else if (activeSection === 2) {
      // FEATURED PLAYERS - Pushes in corner top left
      targetScale.val = 0.8;
      targetPos.x = 1.8;
      targetPos.y = 1.25;
      targetPos.z = -1;
    } 
    else if (activeSection === 3) {
      // MATCH HIGHLIGHTS - Glow and scale
      targetScale.val = 1.15;
      targetPos.x = -2.0;
      targetPos.y = -1.1;
      targetPos.z = -0.5;
    } 
    else if (activeSection === 4) {
      // STATS / HUD - Backseat display
      targetScale.val = 1.45;
      targetPos.x = 2.1;
      targetPos.y = -0.5;
      targetPos.z = -2;
    } 
    else if (activeSection === 5) {
      // PRODUCT GEAR SHOWCASE - Centered interactive draggable, comes from off axis
      targetScale.val = 1.5;
      targetPos.x = -1.35;
      targetPos.y = -0.1;
      targetPos.z = 0;
    } 
    else if (activeSection === 6) {
      // STADIUM ATMOSPHERE - Mid-section overlay
      targetScale.val = 1.1;
      targetPos.x = 1.7;
      targetPos.y = 0.8;
      targetPos.z = -1;
    } 
    else if (activeSection === 7) {
      // FIXTURES LISTING - Bottom right anchor
      targetScale.val = 0.75;
      targetPos.x = -2.25;
      targetPos.y = 1.15;
      targetPos.z = -1.5;
    } 
    else if (activeSection === 8) {
      // NEWS GRID - Drifting
      targetScale.val = 0.95;
      targetPos.x = 2.15;
      targetPos.y = -1.0;
      targetPos.z = -1;
    } 
    else {
      // CLOSING CTA / FOOTER - Small bookend spinning slowly near final call-to-action
      targetScale.val = 1.25;
      targetPos.x = 0;
      targetPos.y = -0.65;
      targetPos.z = 0;
    }

    // Apply smooth inertia translation using GSAP to prevent jarring jumps
    gsap.to(groupRef.current.position, {
      x: targetPos.x,
      y: targetPos.y,
      z: targetPos.z,
      duration: 1.1,
      ease: "power2.out",
    });

    gsap.to(groupRef.current.scale, {
      x: targetScale.val,
      y: targetScale.val,
      z: targetScale.val,
      duration: 1.2,
      ease: "power2.out",
    });

    if (activeSection !== 0 && sphereRef.current) {
      gsap.to(sphereRef.current.rotation, {
        y: `+=0.2`,
        duration: 1.0,
        ease: "power1.out",
      });
    }
  }, [activeSection, scrollProgress]);

  // 7. DRAG TO ROTATE ENGINE (Activates on Section 5 - Gear Showcase!)
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activeSection !== 5) return; // Only allow drag inspection in static Gear Section
    isDragging.current = true;
    previousPointer.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDragging.current || !sphereRef.current) return;

    const deltaX = e.clientX - previousPointer.current.x;
    const deltaY = e.clientY - previousPointer.current.y;

    previousPointer.current = { x: e.clientX, y: e.clientY };

    // Update drag velocity and apply to orientation
    dragVelocity.current.y = deltaX * 0.0045;
    dragVelocity.current.x = deltaY * 0.0045;

    sphereRef.current.rotation.y += dragVelocity.current.y;
    sphereRef.current.rotation.x += dragVelocity.current.x;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDragging.current) return;
    isDragging.current = false;
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-10 overflow-hidden"
    >
      <div 
        className="absolute top-0 left-0 w-full h-full flex justify-center items-center"
        style={{ pointerEvents: activeSection === 5 ? 'auto' : 'none' }}
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className={`${
            activeSection === 5 ? 'cursor-grab active:cursor-grabbing pointer-events-auto' : 'pointer-events-none'
          } block outline-none transition-filter duration-700`}
          style={{
            maxWidth: '100vw',
            maxHeight: '100vh',
            filter: activeSection === 1 ? 'blur(3.8px) opacity(0.24)' : 'none', // Blur translucent backdrop
          }}
        />
      </div>
    </div>
  );
}
