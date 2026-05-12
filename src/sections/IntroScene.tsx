import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface Particle {
  x: number;
  y: number;
  originX: number;
  originY: number;
  phase: number;
  freq: number;
  amp: number;
}

export default function IntroScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const mouseRef = useRef({ x: -1000, y: -1000, active: false });
  const rafRef = useRef<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollHintVisible, setScrollHintVisible] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio, 2);
    let w = window.innerWidth;
    let h = window.innerHeight;

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas!.width = w * dpr;
      canvas!.height = h * dpr;
      ctx!.scale(dpr, dpr);
      sampleText();
    }

    function sampleText() {
      const offscreen = document.createElement('canvas');
      offscreen.width = w;
      offscreen.height = h;
      const oCtx = offscreen.getContext('2d');
      if (!oCtx) return;

      const isMobile = w < 768;
      const fontSize = isMobile ? Math.min(w * 0.09, 42) : Math.min(w * 0.065, 72);
      oCtx.fillStyle = '#fff';
      oCtx.font = `400 ${fontSize}px "Playfair Display", serif`;
      oCtx.textAlign = 'center';
      oCtx.textBaseline = 'middle';

      const line1 = 'Happy Birthday';
      const line2 = 'Anisha';
      const lineHeight = fontSize * 1.4;
      const centerY = h / 2;

      oCtx.fillText(line1, w / 2, centerY - lineHeight * 0.5);
      oCtx.font = `400 ${fontSize * 1.3}px "Playfair Display", serif`;
      oCtx.fillText(line2, w / 2, centerY + lineHeight * 0.5);

      const imageData = oCtx.getImageData(0, 0, w, h);
      const data = imageData.data;
      const newParticles: Particle[] = [];
      const gridSize = isMobile ? 5 : 3;
      const centerX = w / 2;
      const centerYVal = h / 2;

      for (let y = 0; y < h; y += gridSize) {
        for (let x = 0; x < w; x += gridSize) {
          const i = (y * w + x) * 4;
          if (data[i + 3] > 128) {
            const dist = Math.sqrt((x - centerX) ** 2 + (y - centerYVal) ** 2);
            newParticles.push({
              x,
              y,
              originX: x,
              originY: y,
              phase: dist * 0.02,
              freq: 0.3 + Math.random() * 0.4,
              amp: 1.5 + Math.random() * 0.5,
            });
          }
        }
      }

      particlesRef.current = newParticles;
    }

    resize();

    const time = { t: 0 };

    function animate() {
      time.t += 0.016;
      ctx!.clearRect(0, 0, w, h);

      // Dark radial gradient background
      const gradient = ctx!.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.7);
      gradient.addColorStop(0, '#0a0a0a');
      gradient.addColorStop(1, '#050505');
      ctx!.fillStyle = gradient;
      ctx!.fillRect(0, 0, w, h);

      const mouse = mouseRef.current;
      const particles = particlesRef.current;

      ctx!.fillStyle = '#F5F5F0';

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const t = time.t;

        // Breathing animation
        let px = p.originX + Math.sin(t * p.freq + p.phase) * p.amp;
        let py = p.originY + Math.cos(t * p.freq * 0.8 + p.phase) * p.amp;

        // Cursor repulsion
        if (mouse.active) {
          const dx = px - mouse.x;
          const dy = py - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            const force = (1 - dist / 100) * 15;
            px += (dx / dist) * force;
            py += (dy / dist) * force;
          }
        }

        // Spring back when mouse leaves
        if (!mouse.active) {
          const springX = (p.originX - px) * 0.05;
          const springY = (p.originY - py) * 0.05;
          px += springX;
          py += springY;
        }

        p.x = px;
        p.y = py;

        ctx!.fillRect(px, py, 1.5, 1.5);
      }

      rafRef.current = requestAnimationFrame(animate);
    }

    rafRef.current = requestAnimationFrame(animate);

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY, active: true };
    };
    const handleMouseLeave = () => {
      mouseRef.current = { x: -1000, y: -1000, active: false };
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('resize', resize);

    // Show scroll hint after 3s
    const hintTimer = setTimeout(() => setScrollHintVisible(true), 3000);

    // ScrollTrigger for exit
    const trigger = ScrollTrigger.create({
      trigger: containerRef.current,
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => {
        if (canvas) {
          canvas.style.opacity = String(1 - self.progress);
        }
      },
    });

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('resize', resize);
      clearTimeout(hintTimer);
      trigger.kill();
    };
  }, []);

  return (
    <section
      id="intro-scene"
      ref={containerRef}
      className="relative w-full"
      style={{ height: '150vh' }}
    >
      <div className="sticky top-0 w-full h-screen overflow-hidden">
        <canvas
          ref={canvasRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: 1,
          }}
        />

        {/* Scroll hint */}
        <div
          className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 transition-opacity duration-800"
          style={{ opacity: scrollHintVisible ? 1 : 0 }}
        >
          <span className="font-accent text-xs uppercase tracking-[0.2em] text-text-secondary">
            Scroll to begin
          </span>
          <svg
            className="animate-bounce-chevron w-4 h-4 text-text-secondary"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 14l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </section>
  );
}
