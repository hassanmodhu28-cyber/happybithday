import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const stories = [
  {
    num: '01',
    title: 'The First Spark',
    desc: 'That first glance across the room — time stopped, and I knew something extraordinary was beginning. Every love story has a beginning, and ours started with a moment I\'ll never forget.',
    img: './assets/gallery-1.jpg',
  },
  {
    num: '02',
    title: 'Adventures Together',
    desc: 'From spontaneous road trips to quiet Sunday mornings, every adventure is better with you by my side. We don\'t need a destination when the journey itself is the gift.',
    img: './assets/gallery-2.jpg',
  },
  {
    num: '03',
    title: 'Quiet Moments',
    desc: 'It\'s not the grand gestures that matter most, but the quiet moments — a shared look, a gentle touch, the comfortable silence that says more than words ever could.',
    img: './assets/gallery-3.jpg',
  },
  {
    num: '04',
    title: 'Building Dreams',
    desc: 'Together, we\'re not just living in the present — we\'re building a future. Every plan, every hope, every dream feels possible when I imagine it with you.',
    img: './assets/gallery-4.jpg',
  },
  {
    num: '05',
    title: 'Forever & Always',
    desc: 'Some things are written in the stars. Our story is one of them — a testament to the kind of love that grows deeper with every passing day.',
    img: './assets/gallery-5.jpg',
  },
];

export default function GalleryScene() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const storyRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Section title entrance
      gsap.fromTo(
        titleRef.current,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          scrollTrigger: {
            trigger: titleRef.current,
            start: 'top 80%',
          },
        }
      );

      const isMobile = window.innerWidth < 768;

      storyRefs.current.forEach((storyEl) => {
        if (!storyEl) return;

        const img = storyEl.querySelector('.gallery-image') as HTMLElement;
        const textEls = storyEl.querySelectorAll('.gallery-text');

        if (isMobile) {
          // Simpler animation on mobile
          gsap.fromTo(
            img,
            { opacity: 0, y: 30 },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              scrollTrigger: {
                trigger: storyEl,
                start: 'top 75%',
              },
            }
          );
          gsap.fromTo(
            textEls,
            { opacity: 0, y: 20 },
            {
              opacity: 1,
              y: 0,
              stagger: 0.1,
              duration: 0.6,
              scrollTrigger: {
                trigger: storyEl,
                start: 'top 70%',
              },
            }
          );
        } else {
          // Desktop: pinned scroll-driven clip-path reveal
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: storyEl,
              start: 'top top',
              end: '+=150%',
              pin: true,
              scrub: true,
            },
          });

          // Image clip-path reveal + scale + grayscale
          tl.fromTo(
            img,
            {
              clipPath: 'inset(30% 0%)',
              scale: 1.2,
              filter: 'grayscale(100%)',
            },
            {
              clipPath: 'inset(0% 0%)',
              scale: 1,
              filter: 'grayscale(0%)',
              ease: 'none',
              duration: 1,
            },
            0
          );

          // Text stagger
          tl.fromTo(
            textEls,
            { opacity: 0, y: 40 },
            {
              opacity: 1,
              y: 0,
              stagger: 0.1,
              duration: 0.5,
            },
            0.3
          );

          // Exit fade
          tl.to(
            storyEl,
            {
              opacity: 0.3,
              duration: 0.2,
            },
            0.8
          );
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-16 md:py-32">
      {/* Section title */}
      <div ref={titleRef} className="text-center mb-16 md:mb-20 px-6 opacity-0">
        <h2 className="font-display text-4xl md:text-6xl lg:text-7xl text-text-primary mb-4">
          Our Love Story
        </h2>
        <span className="font-accent text-xs uppercase tracking-[0.15em] text-text-secondary">
          Moments that matter
        </span>
      </div>

      {/* Story cards */}
      <div className="max-w-[1200px] mx-auto px-6 md:px-12">
        {stories.map((story, i) => {
          const isReversed = i % 2 === 1;
          return (
            <div
              key={story.num}
              ref={(el) => { storyRefs.current[i] = el; }}
              className="min-h-screen md:min-h-0 flex items-center"
            >
              <div
                className={`w-full flex flex-col md:flex-row items-center gap-8 md:gap-12 py-12 md:py-0 ${
                  isReversed ? 'md:flex-row-reverse' : ''
                }`}
              >
                {/* Image */}
                <div className="w-full md:w-[55%] overflow-hidden rounded">
                  <div
                    className="gallery-image w-full overflow-hidden"
                    style={{ aspectRatio: '4/3' }}
                  >
                    <img
                      src={story.img}
                      alt={story.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                {/* Text */}
                <div className="w-full md:w-[35%] flex flex-col justify-center">
                  <span className="gallery-text font-accent text-4xl md:text-5xl text-accent-gold/30 mb-4 block">
                    {story.num}
                  </span>
                  <h3 className="gallery-text font-display text-2xl md:text-4xl text-text-primary mb-4">
                    {story.title}
                  </h3>
                  <p className="gallery-text font-body text-base md:text-lg text-text-secondary leading-relaxed max-w-[360px]">
                    {story.desc}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
