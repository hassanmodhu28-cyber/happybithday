import { useEffect, useRef, useState } from 'react';

export default function ScrollProgress() {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    // Show after intro (roughly 3s)
    const timer = setTimeout(() => setVisible(true), 3000);

    const handleScroll = () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        setProgress(pct);
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Hide on mobile
  if (typeof window !== 'undefined' && window.innerWidth < 768) return null;

  return (
    <div
      className="fixed right-6 top-1/2 -translate-y-1/2 z-[100] hidden md:block transition-opacity duration-500"
      style={{ opacity: visible ? 1 : 0 }}
    >
      <div className="relative w-px h-[60px] overflow-hidden rounded-full" style={{ background: 'rgba(200, 169, 126, 0.3)' }}>
        <div
          className="absolute top-0 left-0 w-full rounded-full transition-all duration-150"
          style={{
            height: `${progress}%`,
            background: 'linear-gradient(to bottom, rgba(200, 169, 126, 0.3), rgba(200, 169, 126, 1))',
          }}
        />
      </div>
    </div>
  );
}
