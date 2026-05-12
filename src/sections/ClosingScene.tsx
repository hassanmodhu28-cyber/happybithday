import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function ClosingScene() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const dividerRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const signatureRef = useRef<HTMLParagraphElement>(null);
  const buttonRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 70%',
          toggleActions: 'play none none none',
        },
      });

      // Decorative divider
      tl.fromTo(
        dividerRef.current,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.6, ease: 'power2.out' },
        0
      );

      // Headline word-by-word
      if (headlineRef.current) {
        const words = headlineRef.current.querySelectorAll('.word');
        tl.fromTo(
          words,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, stagger: 0.05, duration: 0.5, ease: 'expo.out' },
          0.2
        );
      }

      // Body lines
      if (bodyRef.current) {
        const lines = bodyRef.current.querySelectorAll('.body-line');
        tl.fromTo(
          lines,
          { opacity: 0, y: 15 },
          { opacity: 1, y: 0, stagger: 0.08, duration: 0.4, ease: 'expo.out' },
          0.6
        );
      }

      // Signature
      tl.fromTo(
        signatureRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.6 },
        1.1
      );

      // Button
      tl.fromTo(
        buttonRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out' },
        1.4
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[80vh] flex flex-col items-center justify-center text-center px-6 py-24 md:py-32"
    >
      {/* Decorative divider */}
      <div ref={dividerRef} className="mb-12 origin-center" style={{ transform: 'scaleX(0)' }}>
        <div className="flex items-center gap-2">
          <div className="w-1 h-1 rounded-full bg-accent-gold" />
          <div className="w-16 h-px bg-accent-gold" />
          <div className="w-1 h-1 rounded-full bg-accent-gold" />
        </div>
      </div>

      {/* Headline */}
      <h2
        ref={headlineRef}
        className="font-display text-3xl md:text-5xl lg:text-6xl text-text-primary mb-6"
      >
        {'Happy Birthday, My Love'.split(' ').map((word, i) => (
          <span key={i} className="word inline-block mr-[0.3em] opacity-0">
            {word}
          </span>
        ))}
      </h2>

      {/* Body */}
      <div ref={bodyRef} className="max-w-[500px] mx-auto mb-8">
        <p className="body-line font-body text-lg md:text-xl text-text-secondary leading-relaxed opacity-0">
          May this year bring you as much joy as you bring to everyone around you.
        </p>
        <p className="body-line font-body text-lg md:text-xl text-text-secondary leading-relaxed mt-2 opacity-0">
          You are my favorite person, my best friend, and my greatest adventure.
        </p>
        <p className="body-line font-body text-lg md:text-xl text-text-secondary leading-relaxed mt-2 opacity-0">
          I love you more than words can say.
        </p>
      </div>

      {/* Signature */}
      <p
        ref={signatureRef}
        className="font-accent text-base uppercase tracking-[0.2em] text-accent-gold mb-12 opacity-0"
      >
        Forever Yours
      </p>

      {/* CTA Button */}
      <a
        ref={buttonRef}
        href="mailto:?subject=To%20My%20Love&body=I%20love%20you%20too..."
        className="inline-block font-accent text-base uppercase tracking-[0.1em] px-12 py-4 rounded text-bg opacity-0 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(200,169,126,0.3)] active:translate-y-0 active:shadow-[0_4px_12px_rgba(200,169,126,0.2)]"
        style={{
          background: 'linear-gradient(135deg, #C8A97E 0%, #E5D4B8 100%)',
        }}
      >
        Send Love Back
      </a>

      {/* Footer note */}
      <div className="mt-20 flex items-center gap-1.5">
        <span className="font-accent text-xs text-text-secondary/50">Made with love</span>
        <svg className="w-3 h-3 text-accent-gold/50" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      </div>
    </section>
  );
}
