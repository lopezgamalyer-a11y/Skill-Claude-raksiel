import React from 'react';
import {interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig, Img} from 'remotion';
import {bangers, elite} from './fonts';

export const PageBg: React.FC = () => (
  <div
    style={{
      position: 'absolute', inset: 0,
      background: 'radial-gradient(ellipse at 50% 40%, #2a0d0b 0%, #0a0504 75%)',
    }}
  >
    <div
      style={{
        position: 'absolute', inset: 0, opacity: 0.35,
        backgroundImage: 'radial-gradient(circle, #7a1410 2.2px, transparent 2.8px)',
        backgroundSize: '18px 18px',
      }}
    />
  </div>
);

// Grano animado + semitono superpuesto
export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  const ox = Math.floor(random(`gx${f}`) * 512);
  const oy = Math.floor(random(`gy${f}`) * 512);
  return (
    <>
      <div
        style={{
          position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity: 0.35,
          backgroundImage: `url(${staticFile('assets/images/grain.png')})`,
          backgroundPosition: `${ox}px ${oy}px`,
        }}
      />
      <div
        style={{
          position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity: 0.5,
          backgroundImage: 'radial-gradient(circle, rgba(0,0,0,0.75) 1.3px, transparent 1.9px)',
          backgroundSize: '7px 7px',
        }}
      />
    </>
  );
};

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.6}) => (
  <div
    style={{
      position: 'absolute', inset: 0,
      background: `radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,${strength}) 100%)`,
    }}
  />
);

export const Flash: React.FC<{at: number; color?: string; dur?: number}> = ({at, color = '#fff', dur = 7}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 1, at + dur], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <div style={{position: 'absolute', inset: 0, background: color, opacity: o}} />;
};

export const SpeedLines: React.FC<{
  x: number; y: number; w: number; h: number; opacity?: number; count?: number;
}> = ({x, y, w, h, opacity = 0.5, count = 64}) => {
  const f = useCurrentFrame();
  const cx = w / 2, cy = h / 2;
  const R = Math.hypot(cx, cy) * 1.05;
  const r0 = R * 0.5;
  const polys = Array.from({length: count}).map((_, i) => {
    const jitter = random(`sl-${i}-${Math.floor(f / 2)}`);
    const th = (i / count) * Math.PI * 2 + jitter * 0.05;
    const wd = 0.004 + jitter * 0.012;
    const len = r0 + (R - r0) * (0.45 + 0.55 * random(`sll-${i}-${Math.floor(f / 3)}`));
    const p = (r: number, a: number) => `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
    return `${p(len * 0.62, th - wd)} ${p(R, th)} ${p(len * 0.62, th + wd)}`;
  });
  return (
    <svg style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity}} viewBox={`0 0 ${w} ${h}`}>
      {polys.map((pts, i) => (
        <polygon key={i} points={pts} fill="#fff" />
      ))}
    </svg>
  );
};

export const Ono: React.FC<{
  text: string; at: number; x: number; y: number; size?: number; rot?: number;
  fill?: string; hold?: number;
}> = ({text, at, x, y, size = 220, rot = -8, fill = '#ffd400', hold = 40}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (f < at) return null;
  const p = spring({frame: f - at, fps, config: {damping: 7, stiffness: 240, mass: 0.5}});
  const scale = interpolate(p, [0, 1], [2.8, 1]);
  const o = interpolate(f, [at, at + 2, at + hold, at + hold + 8], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const wob = Math.sin((f - at) * 1.3) * Math.max(0, 3 - (f - at) / 4);
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot + wob}deg) scale(${scale})`,
        opacity: o, fontFamily: bangers, fontSize: size, lineHeight: 1, color: fill, whiteSpace: 'nowrap',
        WebkitTextStroke: `${size * 0.1}px #000`, paintOrder: 'stroke fill',
        textShadow: `${size * 0.05}px ${size * 0.07}px 0 #b3001b, ${size * 0.09}px ${size * 0.13}px 0 #000`,
        letterSpacing: size * 0.01,
      } as React.CSSProperties}
    >
      {text}
    </div>
  );
};

export const Caption: React.FC<{
  text: string; at?: number; x?: number; y: number; w?: number; rot?: number;
  size?: number; bg?: string; color?: string;
}> = ({text, at = 8, x = 60, y, w = 960, rot = -1, size = 46, bg = '#e6dcc0', color = '#150a08'}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (f < at) return null;
  const p = spring({frame: f - at, fps, config: {damping: 12, stiffness: 180}});
  const chars = Math.floor(interpolate(f, [at + 4, at + 4 + text.length * 1.1], [0, text.length], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  }));
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '22px 30px',
        background: bg, border: '7px solid #000', boxShadow: '12px 12px 0 #000',
        transform: `rotate(${rot}deg) scale(${interpolate(p, [0, 1], [0.7, 1])})`,
        opacity: p, fontFamily: elite, fontSize: size, lineHeight: 1.25, color, textTransform: 'uppercase',
        fontWeight: 700, minHeight: size * 1.25 + 44,
      }}
    >
      {text.slice(0, chars)}
      <span style={{opacity: 0}}>{text.slice(chars)}</span>
    </div>
  );
};

export const Fog: React.FC<{opacity?: number; speed?: number}> = ({opacity = 0.3, speed = 0.6}) => {
  const f = useCurrentFrame();
  return (
    <>
      {[0, 1].map((i) => (
        <div
          key={i}
          style={{
            position: 'absolute', inset: 0, mixBlendMode: 'screen', opacity: opacity * (i ? 0.7 : 1),
            backgroundImage: `url(${staticFile('assets/images/fog.png')})`,
            backgroundSize: i ? '1900px 1900px' : '1400px 1400px',
            backgroundPosition: `${(i ? -1 : 1) * f * speed * (i ? 0.7 : 1.2) + i * 300}px ${f * speed * 0.3 + i * 500}px`,
          }}
        />
      ))}
    </>
  );
};

export {Img};
