import React, { useEffect, useRef, useState } from 'react';

interface AnimatedScoreProps {
  value: number;
  className?: string;
}

export const AnimatedScore: React.FC<AnimatedScoreProps> = ({ value, className = '' }) => {
  const [displayValue, setDisplayValue] = useState(value);
  const currentRef = useRef(value);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const startVal = currentRef.current;
    const diff = value - startVal;
    if (diff === 0) return;

    // Instant reset when restarting to 0
    if (value === 0) {
      currentRef.current = 0;
      setDisplayValue(0);
      return;
    }

    const duration = Math.min(420, Math.max(160, Math.abs(diff) * 2));
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(startVal + diff * eased);
      currentRef.current = next;
      setDisplayValue(next);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        currentRef.current = value;
        setDisplayValue(value);
        rafRef.current = null;
      }
    };

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(step);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [value]);

  return <span className={`font-mono-num ${className}`}>{displayValue.toLocaleString()}</span>;
};
