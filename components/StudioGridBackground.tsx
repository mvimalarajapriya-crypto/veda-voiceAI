import React, { useRef, useState, useEffect } from 'react';

const GRID_SIZE = 28;
const PARALLAX_FACTOR = 0.02;

interface StudioGridBackgroundProps {
  className?: string;
  respectReducedMotion?: boolean;
}

export const StudioGridBackground: React.FC<StudioGridBackgroundProps> = ({
  className = '',
  respectReducedMotion = true,
}) => {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (respectReducedMotion && typeof window !== 'undefined') {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      setReducedMotion(mq.matches);
      const handler = () => setReducedMotion(mq.matches);
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    }
  }, [respectReducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    const onMove = (e: MouseEvent) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const x = (e.clientX - w / 2) * PARALLAX_FACTOR;
      const y = (e.clientY - h / 2) * PARALLAX_FACTOR;
      setOffset({ x, y });
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, [reducedMotion]);

  return (
    <div
      className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}
      aria-hidden
    >
      <div
        className="absolute inset-0 opacity-40"
        style={{
          background: 'radial-gradient(ellipse 80% 80% at 20% 20%, rgba(255,255,255,0.02) 0%, transparent 50%)',
        }}
      />
      <div
        className={`absolute inset-0 studio-grid-28 ${!reducedMotion ? 'studio-grid-drift' : ''}`}
        style={{
          backgroundPosition: `${offset.x}px ${offset.y}px`,
        }}
      />
    </div>
  );
};
