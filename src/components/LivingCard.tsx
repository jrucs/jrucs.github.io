import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { CardRecord, ElementId } from '../types';

interface LivingCardProps {
  card: CardRecord;
  videoUrl?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
  speed: number;
}

const ELEMENT_PALETTE: Record<
  string,
  { core: string; glow: string; count: number }
> = {
  fire: { core: 'rgba(255, 224, 130, 0.95)', glow: 'rgba(255, 92, 36, 0.9)', count: 26 },
  air: { core: 'rgba(255, 250, 220, 0.92)', glow: 'rgba(130, 210, 255, 0.8)', count: 22 },
  water: { core: 'rgba(215, 245, 255, 0.92)', glow: 'rgba(64, 178, 255, 0.8)', count: 22 },
  earth: { core: 'rgba(220, 255, 195, 0.94)', glow: 'rgba(78, 214, 128, 0.85)', count: 24 },
};

function spawnParticle(el: ElementId, w: number, h: number, randomY: boolean): Particle {
  if (el === 'fire') {
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : h + Math.random() * 14,
      vx: (Math.random() - 0.5) * 0.5,
      vy: -(0.6 + Math.random() * 1.1),
      r: 1.1 + Math.random() * 2.1,
      alpha: 0.45 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      speed: 0.06 + Math.random() * 0.06,
    };
  }
  if (el === 'air') {
    return {
      x: randomY ? Math.random() * w : -12,
      y: Math.random() * h,
      vx: 0.85 + Math.random() * 1.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: 1 + Math.random() * 1.9,
      alpha: 0.4 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      speed: 0.05 + Math.random() * 0.05,
    };
  }
  if (el === 'water') {
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : h + Math.random() * 14,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -(0.4 + Math.random() * 0.75),
      r: 1.5 + Math.random() * 2.8,
      alpha: 0.35 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.045 + Math.random() * 0.04,
    };
  }
  return {
    x: Math.random() * w,
    y: randomY ? Math.random() * h : h + Math.random() * 14,
    vx: (Math.random() - 0.5) * 0.35,
    vy: -(0.25 + Math.random() * 0.5),
    r: 1.3 + Math.random() * 2.3,
    alpha: 0.4 + Math.random() * 0.55,
    phase: Math.random() * Math.PI * 2,
    speed: 0.045 + Math.random() * 0.05,
  };
}

export function LivingCard({ card, videoUrl }: LivingCardProps) {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    // Subtle inner portrait parallax offset
    const shiftX = (0.5 - px) * 5;
    const shiftY = (0.5 - py) * 5;
    el.style.setProperty('--px', `${shiftX.toFixed(2)}px`);
    el.style.setProperty('--py', `${shiftY.toFixed(2)}px`);
    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  };

  const handleMouseEnter = () => {
    setHovered(true);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
    const el = cardRef.current;
    if (el) {
      el.style.setProperty('--px', '0px');
      el.style.setProperty('--py', '0px');
      el.style.setProperty('--mx', '50%');
      el.style.setProperty('--my', '50%');
    }
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  useEffect(() => {
    if (!hovered || videoUrl) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    const palette = ELEMENT_PALETTE[card.element] || ELEMENT_PALETTE.air;
    const particles: Particle[] = Array.from({ length: palette.count }, () =>
      spawnParticle(card.element, w, h, true)
    );

    let rafId = 0;
    let tick = 0;

    const draw = () => {
      tick += 1;
      ctx.clearRect(0, 0, w, h);

      if (card.element === 'water') {
        ctx.save();
        ctx.strokeStyle = 'rgba(160, 232, 255, 0.2)';
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 3; i++) {
          const yBase = ((tick * 0.45 + i * (h / 3)) % (h + 30)) - 15;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 10) {
            const y = yBase + Math.sin(x * 0.055 + tick * 0.055 + i) * 6;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.restore();
      } else if (card.element === 'air') {
        ctx.save();
        ctx.strokeStyle = 'rgba(220, 245, 255, 0.22)';
        ctx.lineWidth = 1.25;
        for (let i = 0; i < 3; i++) {
          const xOffset = ((tick * 1.6 + i * 75) % (w + 90)) - 45;
          const yBase = h * (0.24 + i * 0.26);
          ctx.beginPath();
          ctx.moveTo(xOffset - 32, yBase);
          ctx.quadraticCurveTo(xOffset, yBase - 12, xOffset + 38, yBase + 4);
          ctx.stroke();
        }
        ctx.restore();
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += p.speed;
        p.x += p.vx + Math.sin(p.phase) * (card.element === 'air' ? 0.15 : 0.35);
        p.y += p.vy;

        const flicker = 0.55 + 0.45 * Math.sin(p.phase * 1.7);
        const alpha = p.alpha * flicker;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.shadowBlur = 9;
        ctx.shadowColor = palette.glow;

        if (card.element === 'water') {
          ctx.strokeStyle = palette.core;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.fillStyle = palette.core;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        if (p.y < -12 || p.y > h + 20 || p.x < -20 || p.x > w + 20) {
          particles[i] = spawnParticle(card.element, w, h, false);
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, w, h);
    };
  }, [hovered, card.element, videoUrl]);

  return (
    <Link
      ref={cardRef}
      to={`/card/${card.set}/${card.slug}`}
      className={`card-tile living-card living-card-${card.element} ${hovered ? 'is-alive' : ''}`}
      aria-label={card.name}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Static card frame, title, border, and rules text box */}
      {card.thumbUrl && (
        <img
          src={card.thumbUrl}
          alt={card.name}
          className="living-card-base"
          loading="lazy"
          decoding="async"
        />
      )}

      {videoUrl ? (
        <video
          ref={videoRef}
          src={videoUrl}
          className="living-card-video"
          muted
          loop
          playsInline
          preload="metadata"
        />
      ) : (
        /* Fallback animated illustration window clipped strictly inside the artwork box */
        <div className="living-card-window" aria-hidden="true">
          {card.thumbUrl && (
            <img
              src={card.thumbUrl}
              alt=""
              className="living-card-portrait"
              loading="lazy"
              decoding="async"
            />
          )}
          <canvas ref={canvasRef} className="living-card-canvas" />
          <div className="living-card-glint" />
        </div>
      )}
    </Link>
  );
}
