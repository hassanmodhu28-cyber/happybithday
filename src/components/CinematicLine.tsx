import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface CinematicLineProps {
  variant: 'love-to-gallery' | 'gallery-to-heart';
}

export default function CinematicLine({ variant }: CinematicLineProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const decorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const path = pathRef.current;
    const svg = svgRef.current;
    const decor = decorRef.current;
    if (!path || !svg) return;

    const length = path.getTotalLength();
    gsap.set(path, {
      strokeDasharray: length,
      strokeDashoffset: length,
    });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: svg,
        start: 'top 80%',
        end: 'bottom 20%',
        scrub: 1,
      },
    });

    tl.to(path, {
      strokeDashoffset: 0,
      duration: 1,
      ease: 'none',
    });

    if (decor) {
      tl.fromTo(
        decor,
        { opacity: 0, scale: 0.5 },
        { opacity: 1, scale: 1, duration: 0.2 },
        0.5
      );
    }

    return () => {
      tl.kill();
    };
  }, [variant]);

  // Different SVG paths for each variant
  const pathD =
    variant === 'love-to-gallery'
      ? 'M 10 0 C 150 50, 200 100, 100 200 S 50 350, 150 400'
      : 'M 150 0 C 50 80, 80 150, 100 200 S 120 300, 80 380';

  return (
    <div className="relative w-full max-w-[200px] mx-auto py-8 md:py-16">
      <svg
        ref={svgRef}
        viewBox="0 0 200 400"
        className="w-full h-auto"
        style={{ overflow: 'visible' }}
      >
        <path
          ref={pathRef}
          d={pathD}
          fill="none"
          stroke="#F5F5F0"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>

      {/* Decorative element at midpoint */}
      <div
        ref={decorRef}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0"
      >
        {variant === 'love-to-gallery' ? (
          <svg className="w-4 h-4 text-accent-gold" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        ) : (
          <svg className="w-4 h-4 text-accent-gold" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        )}
      </div>
    </div>
  );
}
