import React from 'react';
import { motion } from 'framer-motion';

interface StudioCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  as?: 'div' | 'section' | 'article';
}

export const StudioCard: React.FC<StudioCardProps> = ({
  children,
  className = '',
  hover = true,
  as = 'div',
}) => {
  const Comp = motion[as];
  return (
    <Comp
      className={`
        rounded-[20px] border border-studio-divider bg-studio-surface
        shadow-[0_12px_32px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.05)]
        transition-shadow duration-studio-normal
        ${className}
      `}
      whileHover={hover ? { y: -4, transition: { duration: 0.12 } } : undefined}
      style={{ boxShadow: '0 12px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.05)' }}
    >
      {children}
    </Comp>
  );
};
