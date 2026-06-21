import { useEffect, useState, useRef } from 'react';

export default function CustomCursor() {
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const cursorRef = useRef<HTMLDivElement>(null);
  
  // Custom cursor position with spring/lag
  const pos = useRef({ x: 0, y: 0 });
  const target = useRef({ x: 0, y: 0 });

  useEffect(() => {
    // Only enable custom cursor for fine-pointer devices (desktops with mouse)
    const mediaQuery = window.matchMedia('(pointer: fine)');
    if (!mediaQuery.matches) return;

    // Enable custom-cursor-enabled class on body
    document.body.classList.add('custom-cursor-enabled');

    const handleMouseMove = (e: MouseEvent) => {
      target.current.x = e.clientX;
      target.current.y = e.clientY;
      if (!visible) setVisible(true);
    };

    const handleMouseLeave = () => {
      setVisible(false);
    };

    const handleMouseEnter = () => {
      setVisible(true);
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    // Setup interactive hover list listeners
    const addListeners = () => {
      const interactives = document.querySelectorAll('a, button, select, input, [role="button"], .interactive-cursor-target');
      interactives.forEach((el) => {
        el.addEventListener('mouseenter', () => setHovered(true));
        el.addEventListener('mouseleave', () => setHovered(false));
      });
    };

    // Watch for DOM changes to attach listeners to newly added elements
    const observer = new MutationObserver(addListeners);
    observer.observe(document.body, { childList: true, subtree: true });
    addListeners();

    // Smoothed transition loop using RequestAnimationFrame
    let rafId = 0;
    const updatePosition = () => {
      const speed = 0.15; // spring factor
      pos.current.x += (target.current.x - pos.current.x) * speed;
      pos.current.y += (target.current.y - pos.current.y) * speed;

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0) scale(${hovered ? 4.5 : 1})`;
      }
      rafId = requestAnimationFrame(updatePosition);
    };
    rafId = requestAnimationFrame(updatePosition);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      document.body.classList.remove('custom-cursor-enabled');
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [hovered, visible]);

  // Render cursor markup
  return (
    <div
      ref={cursorRef}
      className={`fixed top-0 left-0 w-3 h-3 bg-gold rounded-full pointer-events-none z-[99999] opacity-0 transition-opacity duration-300 mix-blend-difference`}
      style={{
        transform: 'translate3d(-100px, -100px, 0)',
        opacity: visible ? 1 : 0,
        backgroundColor: hovered ? '#ffffff' : '#D8B25C',
        border: hovered ? '1px solid #D8B25C' : 'none',
      }}
    />
  );
}
