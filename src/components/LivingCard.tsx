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
  fire: { core: 'rgba(255, 224, 130, 0.95)', glow: 'rgba(255, 92, 36, 0.85)', count: 28 },
  air: { core: 'rgba(255, 248, 210, 0.9)', glow: 'rgba(245, 200, 66, 0.7)', count: 24 },
  water: { core: 'rgba(210, 242, 255, 0.9)', glow: 'rgba(64, 178, 255, 0.75)', count: 24 },
  earth: { core: 'rgba(220, 255, 190, 0.92)', glow: 'rgba(78, 214, 128, 0.8)', count: 26 },
};

function spawnParticle(el: ElementId, w: number, h: number, randomY: boolean): Particle {
  if (el === 'fire') {
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : h + Math.random() * 20,
      vx: (Math.random() - 0.5) * 0.45,
      vy: -(0.55 + Math.random() * 1.15),
      r: 1.2 + Math.random() * 2.2,
      alpha: 0.4 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
      speed: 0.06 + Math.random() * 0.06,
    };
  }
  if (el === 'air') {
    return {
      x: randomY ? Math.random() * w : -15,
      y: Math.random() * h,
      vx: 0.8 + Math.random() * 1.3,
      vy: (Math.random() - 0.5) * 0.4,
      r: 1 + Math.random() * 2,
      alpha: 0.35 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      speed: 0.05 + Math.random() * 0.05,
    };
  }
  if (el === 'water') {
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : h + Math.random() * 16,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -(0.35 + Math.random() * 0.75),
      r: 1.6 + Math.random() * 3.2,
      alpha: 0.3 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.04 + Math.random() * 0.04,
    };
  }
  // earth / default: drifting forest spores / fireflies
  return {
    x: Math.random() * w,
    y: randomY ? Math.random() * h : h + Math.random() * 20,
    vx: (Math.random() - 0.5) * 0.35,
    vy: -(0.22 + Math.random() * 0.5),
    r: 1.4 + Math.random() * 2.4,
    alpha: 0.35 + Math.random() * 0.6,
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
    const ry = (px - 0.5) * 14; // -7deg to +7deg
    const rx = (0.5 - py) * 12; // -6deg to +6deg
    el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
    el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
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
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
      el.style.setProperty('--mx', '50%');
      el.style.setProperty('--my', '50%');
    }
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  useEffect(() => {
    if (!hovered) return;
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

      // Subtle elemental atmospheric shimmer
      if (card.element === 'water') {
        ctx.save();
        ctx.strokeStyle = 'rgba(155, 226, 255, 0.16)';
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 3; i++) {
          const yBase = ((tick * 0.45 + i * (h / 3)) % (h + 40)) - 20;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 12) {
            const y = yBase + Math.sin(x * 0.045 + tick * 0.05 + i) * 7;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.restore();
      } else if (card.element === 'air') {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 244, 196, 0.15)';
        ctx.lineWidth = 1.25;
        for (let i = 0; i < 3; i++) {
          const xOffset = (tick * 1.4 + i * 90) % (w + 120) - 60;
          const yBase = h * (0.22 + i * 0.26);
          ctx.beginPath();
          ctx.moveTo(xOffset - 40, yBase);
          ctx.quadraticCurveTo(xOffset, yBase - 14, xOffset + 48, yBase + 4);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw & update particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += p.speed;
        p.x += p.vx + Math.sin(p.phase) * (card.element === 'air' ? 0.15 : 0.35);
        p.y += p.vy;

        const flicker = 0.55 + 0.45 * Math.sin(p.phase * 1.7);
        const alpha = p.alpha * flicker;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.shadowBlur = 10;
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

        const outOfBounds =
          p.y < -15 || p.y > h + 25 || p.x < -25 || p.x > w + 25;
        if (outOfBounds) {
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
  }, [hovered, card.element]);

  return (
    <Link
      ref={cardRef}
      to={`/card/${card.set}/${card.slug}`}
      className={`card-tile living-card living-card-${card.element} ${hovered ? 'is-alive' : ''}`}
      title={card.name}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {card.thumbUrl && (
        <img
          src={card.thumbUrl}
          alt={card.name}
          className="living-card-img"
          loading="lazy"
          decoding="async"
        />
      )}
      {videoUrl && (
        <video
          ref={videoRef}
          src={videoUrl}
          className="living-card-video"
          muted
          loop
          playsInline
          preload="none"
        />
      )}
      <canvas ref={canvasRef} className="living-card-canvas" aria-hidden="true" />
      <div className="living-card-glint" aria-hidden="true" />
    </Link>
  );
}
