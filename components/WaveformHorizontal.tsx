import React, { useRef, useEffect } from 'react';

interface WaveformHorizontalProps {
  analyserNode: AnalyserNode | null;
  width: number;
  height: number;
  status?: 'listening' | 'thinking' | 'speaking';
  /** When no analyser, show placeholder bars */
  placeholder?: boolean;
}

const BAR_GAP = 2;
const STUDIO_SAFFRON = '#FF7A00';
const STUDIO_GREEN = '#22C55E';
const STUDIO_RED = '#EF4444';
const STUDIO_BLUE = '#3B82F6';
const PLACEHOLDER_COLOR = 'rgba(180, 120, 80, 0.4)';

export const WaveformHorizontal: React.FC<WaveformHorizontalProps> = ({
  analyserNode,
  width,
  height,
  status = 'listening',
  placeholder = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameId = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const canvasCtx = canvas.getContext('2d');
    if (!canvasCtx) return;

    if (!analyserNode) {
      if (!placeholder) return;
      const barWidth = 3;
      const count = Math.floor(width / (barWidth + BAR_GAP));
      const draw = () => {
        animationFrameId.current = requestAnimationFrame(draw);
        canvasCtx.clearRect(0, 0, width, height);
        for (let i = 0; i < count; i++) {
          const h = 4 + (height - 8) * 0.3 * (0.5 + 0.5 * Math.sin(Date.now() * 0.003 + i * 0.2));
          const x = i * (barWidth + BAR_GAP);
          canvasCtx.fillStyle = PLACEHOLDER_COLOR;
          canvasCtx.fillRect(x, (height - h) / 2, barWidth, h);
        }
      };
      draw();
      return () => {
        if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
      };
    }

    analyserNode.fftSize = 256;
    const bufferLength = analyserNode.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    const barWidth = Math.max(2, (width - (bufferLength - 1) * BAR_GAP) / bufferLength);
    const step = Math.max(1, Math.floor(bufferLength / (width / (barWidth + BAR_GAP))));

    const draw = () => {
      animationFrameId.current = requestAnimationFrame(draw);
      analyserNode.getByteFrequencyData(dataArray);
      canvasCtx.clearRect(0, 0, width, height);

      const [colorStart, colorEnd] =
        status === 'speaking' ? [STUDIO_GREEN, '#16a34a'] : status === 'thinking' ? [STUDIO_BLUE, '#2563eb'] : [STUDIO_SAFFRON, STUDIO_RED];

      const maxBars = Math.min(bufferLength, Math.floor(width / (barWidth + BAR_GAP)));
      for (let i = 0; i < maxBars; i++) {
        const value = dataArray[Math.min(i * step, bufferLength - 1)] / 255;
        const barHeight = Math.max(4, value * (height - 4));
        const x = i * (barWidth + BAR_GAP);
        const y = (height - barHeight) / 2;
        const gradient = canvasCtx.createLinearGradient(x, y + barHeight, x, y);
        gradient.addColorStop(0, colorStart);
        gradient.addColorStop(1, colorEnd);
        canvasCtx.fillStyle = gradient;
        canvasCtx.fillRect(x, y, barWidth, barHeight);
      }
    };

    draw();
    return () => {
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    };
  }, [analyserNode, width, height, status, placeholder]);

  return <canvas ref={canvasRef} width={width} height={height} className="rounded-lg w-full" />;
};
