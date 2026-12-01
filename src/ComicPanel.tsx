import React from 'react';
import {Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

// Cámara sobre la imagen fuente (640x360 tras recortar barras negras), coordenadas en px de la fuente.
export type Cam = {cx: number; cy: number; s: number};
export type Seg = {from: number; to: number; a: Cam; b: Cam; mode?: 'linear' | 'ease' | 'spring'};
export type Shake = {at: number; dur: number; amp: number};
export type Box = {x: number; y: number; w: number; h: number};

const SRC_W = 640;
const SRC_H = 360;
const UP = 4; // la imagen escalada es 4x

export const ComicPanel: React.FC<{
  box: Box;
  segs: Seg[];
  shakes?: Shake[];
  tilt?: number;
  blackUntil?: number;
  brightness?: number;
  contrast?: number;
  sat?: number;
  flicker?: number;
  glitches?: Shake[];
  blur?: number; // intensidad del motion blur direccional (whip pan)
  fadeIn?: number;
  id: string;
  imageSrc?: string;
}> = ({box, segs, shakes = [], tilt = 0, blackUntil = 0, brightness = 1, contrast = 1.25, sat = 0.9, blur = 0, flicker = 0, glitches = [], fadeIn = 0, id, imageSrc}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();

  const camAt = (fr: number): Cam => {
    let seg = segs[0];
    for (const s of segs) if (fr >= s.from) seg = s;
    const dur = Math.max(1, seg.to - seg.from);
    const lf = fr - seg.from;
    let p: number;
    if (seg.mode === 'spring') {
      p = spring({frame: lf, fps, durationInFrames: dur, config: {damping: 11, stiffness: 220, mass: 0.6}});
    } else if (seg.mode === 'ease') {
      p = interpolate(lf, [0, dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.7, 0, 0.2, 1)});
    } else {
      p = interpolate(lf, [0, dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    }
    const lerp = (u: number, v: number) => u + (v - u) * p;
    return {cx: lerp(seg.a.cx, seg.b.cx), cy: lerp(seg.a.cy, seg.b.cy), s: seg.a.s * Math.pow(seg.b.s / seg.a.s, p)};
  };

  const clampCam = (c: Cam): Cam => {
    const s = Math.max(c.s, box.w / SRC_W, box.h / SRC_H);
    const hw = box.w / (2 * s), hh = box.h / (2 * s);
    return {s, cx: Math.min(SRC_W - hw, Math.max(hw, c.cx)), cy: Math.min(SRC_H - hh, Math.max(hh, c.cy))};
  };

  const cam = clampCam(camAt(f));
  const prev = clampCam(camAt(Math.max(0, f - 1)));
  const speedX = Math.abs((cam.cx - prev.cx) * cam.s);
  const bx = Math.min(40, speedX * 0.9) * (blur || 0);

  // Screen shake determinista
  let sx = 0, sy = 0, sr = 0;
  for (const sh of shakes) {
    if (f >= sh.at && f < sh.at + sh.dur) {
      const k = 1 - (f - sh.at) / sh.dur;
      sx += (random(`shx${f}${sh.at}`) - 0.5) * 2 * sh.amp * k;
      sy += (random(`shy${f}${sh.at}`) - 0.5) * 2 * sh.amp * k;
      sr += (random(`shr${f}${sh.at}`) - 0.5) * 2 * (sh.amp / 30) * k;
    }
  }

  // Parpadeo de luz (lámpara defectuosa) determinista
  let br = brightness;
  if (flicker > 0) {
    const slow = 0.85 + 0.15 * Math.sin(f * 0.37) * Math.sin(f * 0.11);
    const dip = random(`fl${Math.floor(f / 2)}`) > 0.86 ? 1 - flicker * (0.5 + 0.5 * random(`fd${f}`)) : 1;
    br = brightness * slow * dip;
  }
  // Glitch: aberración cromática + salto lateral
  let gl = 0;
  for (const g of glitches) if (f >= g.at && f < g.at + g.dur) gl = Math.max(gl, g.amp * (random(`gl${f}`) > 0.3 ? 1 : 0.3));
  if (gl > 0) sx += (random(`gsx${f}`) - 0.5) * gl * 3;

  const tx = box.w / 2 - cam.cx * cam.s + sx;
  const ty = box.h / 2 - cam.cy * cam.s + sy;

  const edge = 12;
  const outer = 'polygon(0.3% 0.6%, 99.4% 0%, 100% 99.2%, 0.5% 100%)';
  const inner = 'polygon(0.4% 0.5%, 99.5% 0.2%, 99.8% 99.1%, 0.6% 99.6%)';
  const visible = f >= blackUntil;
  const fade = fadeIn > 0 ? interpolate(f, [0, fadeIn], [0, 1], {extrapolateRight: 'clamp'}) : 1;

  return (
    <div
      style={{
        position: 'absolute', left: box.x - edge, top: box.y - edge, width: box.w + edge * 2, height: box.h + edge * 2,
        background: '#f4f0e6', clipPath: outer, transform: `rotate(${tilt + sr}deg)`, opacity: fade,
        boxShadow: '0 0 40px #000',
      }}
    >
      <svg width="0" height="0" style={{position: 'absolute'}}>
        <filter id={`mb-${id}`} x="-30%" y="-10%" width="160%" height="120%">
          <feGaussianBlur stdDeviation={`${bx} 0`} />
        </filter>
      </svg>
      <div style={{position: 'absolute', left: edge, top: edge, width: box.w, height: box.h, overflow: 'hidden', clipPath: inner, background: '#000'}}>
        {visible && (
          <div
            style={{
              position: 'absolute', left: 0, top: 0, width: SRC_W * UP, height: SRC_H * UP,
              transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${cam.s / UP})`,
              filter: `${bx > 0.5 ? `url(#mb-${id}) ` : ''}contrast(${contrast}) saturate(${sat}) brightness(${br})${gl > 0 ? ` drop-shadow(${gl * 0.5}px 0 0 rgba(255,0,0,.75)) drop-shadow(${-gl * 0.5}px 0 0 rgba(0,255,255,.6))` : ''}`,
              willChange: 'transform',
            }}
          >
            <Img src={imageSrc ?? staticFile('assets/images/panel_source_4x.png')} style={{width: '100%', height: '100%'}} />
          </div>
        )}
        <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 160px 40px rgba(0,0,0,0.65)'}} />
      </div>
    </div>
  );
};
