import { useEffect, useRef, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

type EnvelopeState = 'closed' | 'opening' | 'open';

export default function LoveLetterScene() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const envelopeRef = useRef<HTMLDivElement>(null);
  const flapRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLDivElement>(null);
  const letterRef = useRef<HTMLDivElement>(null);
  const crackRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<EnvelopeState>('closed');
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  // Entrance animation
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        envelopeRef.current,
        { opacity: 0, y: 60, scale: 0.95 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 1,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 70%',
          },
        }
      );

      gsap.fromTo(
        titleRef.current,
        { opacity: 0, y: -10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Letter text parallax tilt
  useEffect(() => {
    if (state !== 'open') return;
    const letter = letterRef.current;
    if (!letter) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = letter.getBoundingClientRect();
      const dx = (e.clientX - rect.left - rect.width / 2) / rect.width;
      const dy = (e.clientY - rect.top - rect.height / 2) / rect.height;
      letter.style.transform = `perspective(600px) rotateX(${-dy * 2}deg) rotateY(${dx * 2}deg)`;
    };

    letter.addEventListener('mousemove', handleMouseMove);
    return () => letter.removeEventListener('mousemove', handleMouseMove);
  }, [state]);

  const handleSealClick = useCallback(() => {
    if (state !== 'closed') return;
    setState('opening');

    const tl = gsap.timeline({
      onComplete: () => setState('open'),
    });
    timelineRef.current = tl;

    // 1. Seal shakes
    tl.to(sealRef.current, {
      rotation: 5,
      duration: 0.06,
      repeat: 9,
      yoyo: true,
      ease: 'none',
    });

    // 2. Crack appears
    tl.to(
      crackRef.current,
      {
        scaleX: 1,
        opacity: 1,
        duration: 0.3,
        ease: 'power2.out',
      },
      0.3
    );

    // 3. Seal splits and falls
    tl.to(
      sealRef.current,
      {
        y: 50,
        rotation: -15,
        opacity: 0,
        duration: 0.8,
        ease: 'power2.in',
      },
      0.6
    );

    // 4. Flap opens (3D rotate)
    tl.to(
      flapRef.current,
      {
        rotateX: 180,
        duration: 1.2,
        ease: 'power2.inOut',
      },
      0.8
    );

    // 5. Letter slides out
    tl.to(
      letterRef.current,
      {
        y: -220,
        rotation: -2,
        duration: 1.5,
        ease: 'expo.out',
      },
      1.2
    );

    // 6. Letter text reveals line by line
    const lines = letterRef.current?.querySelectorAll('.letter-line');
    if (lines) {
      tl.fromTo(
        lines,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.1,
          duration: 0.6,
          ease: 'expo.out',
        },
        1.8
      );
    }
  }, [state]);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen flex flex-col items-center justify-center px-6 py-24"
    >
      {/* Scene title */}
      <div ref={titleRef} className="mb-12 opacity-0">
        <span className="font-accent text-sm uppercase tracking-[0.15em] text-text-secondary">
          A Letter for You
        </span>
      </div>

      {/* Envelope */}
      <div
        ref={envelopeRef}
        className="relative opacity-0"
        style={{ width: 'min(500px, 85vw)', perspective: '800px' }}
      >
        {/* Envelope body */}
        <div
          className="relative w-full rounded-sm overflow-hidden"
          style={{
            aspectRatio: '16/10',
            background: 'linear-gradient(135deg, #E8E0D4 0%, #D4C8B8 50%, #C8B8A0 100%)',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
          }}
        >
          {/* Envelope pocket (bottom part) */}
          <div
            className="absolute bottom-0 left-0 w-full"
            style={{
              height: '55%',
              background: 'linear-gradient(to bottom, #DDD5C8, #C8B8A0)',
              clipPath: 'polygon(0 30%, 50% 0, 100% 30%, 100% 100%, 0 100%)',
            }}
          />

          {/* Letter (inside, slides out) */}
          <div
            ref={letterRef}
            className="absolute left-[5%] w-[90%] z-20"
            style={{
              bottom: '10%',
              background: '#FAF6EF',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
              borderRadius: '2px',
              padding: 'clamp(20px, 4vw, 40px)',
              transformOrigin: 'bottom center',
            }}
          >
            {/* Paper texture overlay */}
            <div
              className="absolute inset-0 opacity-[0.03] pointer-events-none"
              style={{
                backgroundImage:
                  'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\'/%3E%3C/svg%3E")',
                backgroundSize: '200px',
              }}
            />

            <div className="relative z-10">
              <p className="font-display text-2xl md:text-3xl text-[#2C1810] mb-6 letter-line opacity-0">
                My Dearest Anisha,
              </p>

              <p className="font-body text-base md:text-lg text-[#3D2B1F] leading-relaxed mb-4 letter-line opacity-0">
                Every moment with you feels like a scene from a story I never want to end. Your
                laughter is the soundtrack to my best days, and your presence turns the ordinary
                into something magical.
              </p>

              <div className="flex justify-center my-4">
                <svg
                  className="w-4 h-4 text-accent-gold letter-line opacity-0"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
              </div>

              <p className="font-body text-base md:text-lg text-[#3D2B1F] leading-relaxed mb-4 letter-line opacity-0">
                I am endlessly grateful for the way you see the world — with kindness, with wonder,
                with a heart that's always open. You inspire me to be better, to love deeper, to
                live more fully.
              </p>

              <div className="flex justify-center my-4">
                <svg
                  className="w-4 h-4 text-accent-gold letter-line opacity-0"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
              </div>

              <p className="font-body text-base md:text-lg text-[#3D2B1F] leading-relaxed mb-8 letter-line opacity-0">
                On this special day, I want you to know that you are loved — not just for who you
                are to me, but for the beautiful soul you are to everyone lucky enough to know you.
              </p>

              <p className="font-body italic text-base md:text-lg text-[#3D2B1F] mb-2 letter-line opacity-0">
                With all my love,
              </p>
              <p className="font-display text-xl md:text-2xl text-accent-gold letter-line opacity-0">
                Your Forever
              </p>
            </div>
          </div>

          {/* Envelope flap (top, folds back) */}
          <div
            ref={flapRef}
            className="absolute top-0 left-0 w-full z-10 envelope-flap"
            style={{
              height: '55%',
              background: 'linear-gradient(135deg, #E8E0D4 0%, #DDD5C8 50%, #D0C4B0 100%)',
              clipPath: 'polygon(0 0, 100% 0, 100% 60%, 50% 100%, 0 60%)',
              transformStyle: 'preserve-3d',
            }}
          />

          {/* Wax seal on flap */}
          {state !== 'open' && (
            <div
              ref={sealRef}
              onClick={handleSealClick}
              className="absolute z-30 cursor-pointer"
              style={{
                top: '30%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: 'clamp(60px, 12vw, 90px)',
                height: 'clamp(60px, 12vw, 90px)',
              }}
            >
              <div
                className="w-full h-full rounded-full flex items-center justify-center animate-seal-rotate transition-transform duration-300 hover:scale-105"
                style={{
                  background: 'radial-gradient(circle at 35% 35%, #E5D4B8, #C8A97E 40%, #A08050 100%)',
                  boxShadow: '0 4px 15px rgba(0,0,0,0.3), inset 0 -2px 5px rgba(0,0,0,0.1)',
                }}
              >
                {/* Glossy highlight */}
                <div
                  className="absolute top-[15%] left-[15%] w-[35%] h-[25%] rounded-full pointer-events-none"
                  style={{
                    background: 'radial-gradient(ellipse, rgba(255,255,255,0.3) 0%, transparent 70%)',
                  }}
                />
                <span
                  className="font-display text-2xl md:text-4xl select-none"
                  style={{
                    color: 'rgba(255,255,255,0.4)',
                    textShadow: '1px 1px 2px rgba(0,0,0,0.2)',
                  }}
                >
                  A
                </span>
              </div>

              {/* Crack line (hidden until animation) */}
              <div
                ref={crackRef}
                className="absolute top-1/2 left-[10%] w-[80%] h-[1px] origin-center"
                style={{
                  transform: 'scaleX(0)',
                  opacity: 0,
                  background: 'linear-gradient(90deg, transparent, #8B0000, transparent)',
                }}
              />
            </div>
          )}
        </div>

        {/* Surface shadow */}
        <div
          className="absolute -bottom-4 left-[10%] w-[80%] h-8 rounded-full"
          style={{
            background: 'radial-gradient(ellipse, rgba(0,0,0,0.3) 0%, transparent 70%)',
          }}
        />
      </div>
    </section>
  );
}
