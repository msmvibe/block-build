import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { BLOCK_THEMES } from '../game/shapes';
import type { BlockColorId } from '../types/game';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  color: string;
  lightColor: string;
  alpha: number;
  decay: number;
  kind: 'shard' | 'spark';
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  alpha: number;
}

export interface BurstCellInput {
  x: number;
  y: number;
  size: number;
  color: BlockColorId;
}

export interface ParticleCanvasHandle {
  burstCells: (cells: BurstCellInput[], intensity?: number) => void;
  spawnShockwave: (x: number, y: number, color: BlockColorId, radius?: number) => void;
}

export const ParticleCanvas = forwardRef<ParticleCanvasHandle>((_, ref) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const wavesRef = useRef<Shockwave[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  const ensureRunning = () => {
    if (rafRef.current !== null) return;
    lastTimeRef.current = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTimeRef.current) / 1000, 0.05);
      lastTimeRef.current = now;

      const canvas = canvasRef.current;
      if (!canvas) {
        rafRef.current = null;
        return;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafRef.current = null;
        return;
      }

      const dpr = window.devicePixelRatio || 1;
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Update & draw shockwaves
      const nextWaves: Shockwave[] = [];
      for (const wave of wavesRef.current) {
        wave.radius += (wave.maxRadius - wave.radius) * Math.min(1, dt * 11);
        wave.alpha -= dt * 2.2;
        if (wave.alpha > 0.01) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
          ctx.strokeStyle = wave.color;
          ctx.globalAlpha = Math.max(0, wave.alpha);
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.restore();
          nextWaves.push(wave);
        }
      }
      wavesRef.current = nextWaves;

      // Update & draw particles
      const nextParticles: Particle[] = [];
      for (const p of particlesRef.current) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 640 * dt; // crisp arcade gravity
        p.vx *= 1 - 1.6 * dt;
        p.rotation += p.vRot * dt;
        p.alpha -= p.decay * dt;

        if (p.alpha > 0.01) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);

          if (p.kind === 'shard') {
            const half = p.size / 2;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.roundRect(-half, -half, p.size, p.size, p.size * 0.22);
            ctx.fill();

            // Subtle highlight edge on shard
            ctx.fillStyle = p.lightColor;
            ctx.globalAlpha = Math.max(0, p.alpha * 0.45);
            ctx.fillRect(-half * 0.65, -half * 0.65, p.size * 0.65, p.size * 0.25);
          } else {
            ctx.fillStyle = p.lightColor;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
          nextParticles.push(p);
        }
      }
      particlesRef.current = nextParticles;
      ctx.restore();

      if (particlesRef.current.length > 0 || wavesRef.current.length > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    const updateSize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => {
      window.removeEventListener('resize', updateSize);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  useImperativeHandle(ref, () => ({
    burstCells(cells: BurstCellInput[], intensity = 1) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const shardCount = reducedMotion ? 3 : Math.min(10, Math.round(7 * intensity));
      const sparkCount = reducedMotion ? 1 : Math.min(6, Math.round(4 * intensity));

      for (const cell of cells) {
        const theme = BLOCK_THEMES[cell.color];

        for (let i = 0; i < shardCount; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = (130 + Math.random() * 290) * (0.85 + intensity * 0.15);
          particlesRef.current.push({
            x: cell.x + (Math.random() - 0.5) * cell.size * 0.45,
            y: cell.y + (Math.random() - 0.5) * cell.size * 0.45,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 90,
            size: Math.max(4, cell.size * (0.16 + Math.random() * 0.16)),
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 14,
            color: theme.particleHex,
            lightColor: theme.particleLightHex,
            alpha: 1,
            decay: 1.4 + Math.random() * 0.8,
            kind: 'shard',
          });
        }

        for (let i = 0; i < sparkCount; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 180 + Math.random() * 340;
          particlesRef.current.push({
            x: cell.x,
            y: cell.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 60,
            size: Math.max(3, cell.size * (0.1 + Math.random() * 0.1)),
            rotation: 0,
            vRot: 0,
            color: theme.particleHex,
            lightColor: '#FFFFFF',
            alpha: 1,
            decay: 1.8 + Math.random() * 0.9,
            kind: 'spark',
          });
        }
      }

      ensureRunning();
    },

    spawnShockwave(x: number, y: number, color: BlockColorId, radius = 160) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reducedMotion) return;

      const theme = BLOCK_THEMES[color];
      wavesRef.current.push({
        x,
        y,
        radius: 14,
        maxRadius: radius,
        color: theme.particleLightHex,
        alpha: 0.72,
      });
      ensureRunning();
    },
  }));

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-40 pointer-events-none"
    />
  );
});

ParticleCanvas.displayName = 'ParticleCanvas';
