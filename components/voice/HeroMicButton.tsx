import React from 'react';
import { motion } from 'framer-motion';
import { MicrophoneIcon } from '../icons';

interface HeroMicButtonProps {
  isActive: boolean;
  status: 'idle' | 'connecting' | 'listening' | 'thinking' | 'speaking' | 'error';
  onClick: () => void;
  disabled?: boolean;
  ariaLabel?: string;
}

const SIZE = 120;

export const HeroMicButton: React.FC<HeroMicButtonProps> = ({
  isActive,
  status,
  onClick,
  disabled = false,
  ariaLabel = 'Start or stop voice conversation',
}) => {
  const isRecording = status === 'listening' || status === 'thinking';
  const isPressed = isActive && !isRecording;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="relative rounded-full flex items-center justify-center flex-shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-studio-saffron focus-visible:ring-offset-2 focus-visible:ring-offset-studio-base"
      style={{
        width: SIZE,
        height: SIZE,
        background: isRecording
          ? 'radial-gradient(circle at 30% 30%, #2a1a1a, #1a0a0a)'
          : 'radial-gradient(circle at 30% 30%, #2a2a2a, #141414)',
        boxShadow: isRecording
          ? '0 0 40px rgba(239,68,68,0.4), inset 0 0 30px rgba(239,68,68,0.15)'
          : '0 8px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)',
        border: isRecording ? '2px solid rgba(239,68,68,0.5)' : '1px solid rgba(255,255,255,0.06)',
      }}
      whileHover={disabled ? {} : { scale: 1.02, boxShadow: '0 0 32px rgba(255,122,0,0.25)' }}
      whileTap={disabled ? {} : { scale: 0.98, y: 2 }}
      aria-label={ariaLabel}
      aria-pressed={isActive}
    >
      {/* Ripple when recording */}
      {isRecording && (
        <motion.span
          className="absolute inset-0 rounded-full border-2 border-studio-red/50"
          animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.2, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      <span className="relative z-10 text-studio-text-primary">
        {status === 'connecting' ? (
          <motion.span
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 1.2, repeat: Infinity }}
          >
            <MicrophoneIcon className="w-12 h-12" />
          </motion.span>
        ) : (
          <MicrophoneIcon
            className={`w-12 h-12 ${isRecording ? 'text-studio-red' : 'text-studio-text-primary'}`}
          />
        )}
      </span>
    </motion.button>
  );
};
