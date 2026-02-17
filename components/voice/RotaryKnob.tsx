import React, { useRef, useState, useCallback } from 'react';
import { motion } from 'framer-motion';

const MIN_ROTATION = -135;
const MAX_ROTATION = 135;

interface RotaryKnobProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label: string;
  step?: number;
}

export const RotaryKnob: React.FC<RotaryKnobProps> = ({
  value,
  onChange,
  min = 0,
  max = 1,
  label,
  step = 0.01,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const startYRef = useRef(0);
  const startValueRef = useRef(0);

  const valueToRotation = useCallback(
    (v: number) => MIN_ROTATION + ((v - min) / (max - min)) * (MAX_ROTATION - MIN_ROTATION),
    [min, max]
  );
  const rotationToValue = useCallback(
    (rot: number) => {
      const t = (rot - MIN_ROTATION) / (MAX_ROTATION - MIN_ROTATION);
      return min + t * (max - min);
    },
    [min, max]
  );

  const rotation = valueToRotation(value);
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  const roundStep = (v: number) => Math.round(v / step) * step;

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      setIsDragging(true);
      startYRef.current = e.clientY;
      startValueRef.current = value;
    },
    [value]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging) return;
      const dy = startYRef.current - e.clientY;
      const sensitivity = 0.005;
      const newValue = clamp(roundStep(startValueRef.current + dy * sensitivity));
      onChange(newValue);
    },
    [isDragging, min, max, step, onChange]
  );

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    setIsDragging(false);
  }, []);

  return (
    <div className="flex flex-col items-center gap-1">
      <motion.div
        className="relative w-12 h-12 rounded-full cursor-grab active:cursor-grabbing select-none touch-none"
        style={{
          background: 'radial-gradient(circle at 30% 30%, #3a3a3a, #1a1a1a 60%, #0d0d0d)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)',
        }}
        animate={{ rotate: rotation }}
        transition={{ type: 'tween', duration: 0.12, ease: [0.4, 0, 0.2, 1] }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        role="slider"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        tabIndex={0}
        onKeyDown={(e) => {
          const delta = e.key === 'ArrowUp' || e.key === 'Right' ? step : e.key === 'ArrowDown' || e.key === 'Left' ? -step : 0;
          if (delta) {
            e.preventDefault();
            onChange(clamp(roundStep(value + delta)));
          }
        }}
      >
        {/* Notch indicator */}
        <div
          className="absolute top-1 left-1/2 w-1 h-2 -translate-x-1/2 rounded-sm bg-studio-saffron/90"
          style={{ boxShadow: '0 0 4px rgba(255,122,0,0.5)' }}
        />
      </motion.div>
      <span className="text-[10px] text-studio-text-secondary capitalize">{label}</span>
    </div>
  );
};
