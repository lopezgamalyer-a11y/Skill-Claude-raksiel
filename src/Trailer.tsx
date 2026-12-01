import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {ComicPanel, Box, Seg, Shake} from './ComicPanel';
import {Caption, Flash, Fog, Grain, Ono, PageBg, SpeedLines, Vignette} from './fx';
import {bangers} from './fonts';

const FPS = 30;
const sec = (s: number) => Math.round(s * FPS);
export const TOTAL_FRAMES = sec(30);

type SceneDef = {
  start: number; // segundos
  dur: number;
  box: Box;
  segs: Seg[];
  shakes?: Shake[];
  tilt?: number;
  blackUntil?: number;
  brightness?: number;
  blur?: number;
  contrast?: number;
  flicker?: number;
  glitches?: Shake[];
  fog?: number;
  fadeIn?: number;
  speedLines?: number;
  flashAt?: number;
  flashColor?: string;
  overlay?: React.ReactNode;
};

const FULL: Box = {x: 0, y: 0, w: 1080, h: 1920};
const wide = (y: number, h: number): Box => ({x: 40, y, w: 1000, h});

const scenes: SceneDef[] = [
  // 1 · 0–3 s: grietas, zoom-in lento
  {
    start: 0, dur: 3, box: wide(380, 800), tilt: -0.6, brightness: 1.7, contrast: 1.4, flicker: 0.7, fog: 0.22,
    segs: [{from: 0, to: 90, a: {cx: 91, cy: 60, s: 5.6}, b: {cx: 91, cy: 60, s: 6.6}}],
    overlay: (
      <Caption at={10} y={1310} text="Harry Mason y su hija Cheryl viajan de vacaciones…" />
    ),
  },
  // 2 · 3–6 s: título, whip pan
  {
    start: 3, dur: 3, box: wide(520, 700), tilt: 0.5,
    blur: 1.4, flicker: 0.5, fog: 0.2,
    segs: [
      {from: 0, to: 10, a: {cx: 540, cy: 180, s: 2.7}, b: {cx: 190, cy: 180, s: 2.7}, mode: 'ease'},
      {from: 10, to: 90, a: {cx: 190, cy: 180, s: 2.7}, b: {cx: 190, cy: 180, s: 2.85}},
    ],
    overlay: <Caption at={22} y={1340} text="…rumbo a un pueblo llamado Silent Hill." rot={1} />,
  },
  // 3 · 6–9 s: derrape + choque
  {
    start: 6, dur: 3, box: {x: 0, y: 340, w: 1080, h: 1100}, tilt: 0, brightness: 1.8, contrast: 1.4, fog: 0.15,
    glitches: [{at: 60, dur: 8, amp: 24}],
    segs: [
      {from: 0, to: 60, a: {cx: 85, cy: 60, s: 7.2}, b: {cx: 85, cy: 60, s: 7.8}},
      {from: 60, to: 90, a: {cx: 85, cy: 60, s: 7.8}, b: {cx: 85, cy: 60, s: 10}, mode: 'spring'},
    ],
    shakes: [{at: 30, dur: 6, amp: 8}, {at: 60, dur: 12, amp: 44}],
    flashAt: 60, speedLines: 0.4,
    overlay: (
      <>
        <Ono text="¡SCREEECH!" at={30} x={540} y={640} size={190} rot={-7} hold={26} />
        <Ono text="¡CRASH!" at={60} x={540} y={1400} size={300} rot={6} hold={26} fill="#ff4a1c" />
      </>
    ),
  },
  // 4 · 9–12 s: despierta solo
  {
    start: 9, dur: 3, box: wide(400, 800), tilt: 0.7, brightness: 1.5, contrast: 1.4, fadeIn: 24, flicker: 0.85, fog: 0.3,
    segs: [{from: 0, to: 90, a: {cx: 91, cy: 295, s: 6.2}, b: {cx: 91, cy: 295, s: 6.9}}],
    overlay: <Caption at={22} y={1320} text="Despierta solo. Cheryl ha desaparecido." />,
  },
  // 5 · 12–15 s: la tubería, zoom + paneo vertical
  {
    start: 12, dur: 3, box: wide(380, 800), tilt: -0.5, flicker: 0.4, fog: 0.3,
    segs: [{from: 0, to: 90, a: {cx: 283, cy: 296, s: 6.5}, b: {cx: 283, cy: 280, s: 7.6}}],
    overlay: <Caption at={14} y={1310} text="La niebla lo cubre todo." rot={-1.5} />,
  },
  // 6 · 15–18 s: paneo largo + líneas de velocidad
  {
    start: 15, dur: 3, box: wide(460, 900), tilt: 0.4, blur: 0.5, speedLines: 0.28, brightness: 1.7, contrast: 1.4, fog: 0.35, flicker: 0.6,
    segs: [{from: 0, to: 90, a: {cx: 90, cy: 60, s: 6}, b: {cx: 200, cy: 60, s: 6}}],
    overlay: <Caption at={14} y={1460} text="Una ciudad vacía… y una sirena." rot={1} />,
  },
  // 7 · 18–22 s: revelación de la enfermera
  {
    start: 18, dur: 4, box: FULL, tilt: 0, blackUntil: 30,
    segs: [
      {from: 0, to: 30, a: {cx: 370, cy: 180, s: 5.4}, b: {cx: 370, cy: 180, s: 5.4}},
      {from: 30, to: 46, a: {cx: 370, cy: 180, s: 5.4}, b: {cx: 368, cy: 110, s: 7.6}, mode: 'spring'},
      {from: 46, to: 120, a: {cx: 368, cy: 110, s: 7.6}, b: {cx: 368, cy: 105, s: 8.4}},
    ],
    shakes: [{at: 30, dur: 12, amp: 54}, {at: 72, dur: 6, amp: 20}],
    glitches: [{at: 30, dur: 10, amp: 30}, {at: 68, dur: 5, amp: 22}, {at: 100, dur: 6, amp: 26}],
    fog: 0.18, flicker: 0.35,
    flashAt: 30, flashColor: '#d11a1a', speedLines: 0.45,
    overlay: <Ono text="¡¡CRACK!!" at={30} x={540} y={1450} size={300} rot={-6} hold={50} />,
  },
  // 8 · 22–26 s: cuerpo entero, zoom-out + pulsos
  {
    start: 22, dur: 4, box: wide(260, 1300), tilt: -0.4, flicker: 0.45, fog: 0.25,
    glitches: [{at: 60, dur: 5, amp: 20}, {at: 90, dur: 7, amp: 30}],
    segs: [{from: 0, to: 120, a: {cx: 450, cy: 150, s: 5.0}, b: {cx: 450, cy: 185, s: 3.8}}],
    shakes: [{at: 30, dur: 8, amp: 16}, {at: 60, dur: 8, amp: 20}, {at: 90, dur: 8, amp: 24}],
    overlay: (
      <>
        <Caption at={8} y={1620} w={900} x={90} text="Algo lo observa." rot={-1.2} size={50} />
        <Caption at={62} y={1620} w={900} x={90} text="Algo lo persigue." rot={1.2} size={50} bg="#ff4a1c" color="#fff" />
      </>
    ),
  },
  // 9 · 26–30 s: cierre / título
  {
    start: 26, dur: 4, box: wide(240, 1100), tilt: 0, fog: 0.25, flicker: 0.3,
    segs: [{from: 0, to: 120, a: {cx: 489, cy: 180, s: 3.3}, b: {cx: 489, cy: 175, s: 3.6}}],
    overlay: (
      <>
        <div
          style={{
            position: 'absolute', left: 0, width: 1080, top: 1400, textAlign: 'center', fontFamily: bangers,
            fontSize: 200, lineHeight: 1, color: '#e8e2d0', letterSpacing: 6,
            WebkitTextStroke: '14px #000', paintOrder: 'stroke fill', transform: 'rotate(-2deg)',
            textShadow: '10px 12px 0 #8c0f12, 16px 20px 0 #000',
          } as React.CSSProperties}
        >
          SILENT HILL
        </div>
        <Caption at={24} y={1680} x={90} w={900} text="Encuentra a Cheryl." size={52} rot={1} />
      </>
    ),
  },
];

const Scene: React.FC<{def: SceneDef; idx: number}> = ({def, idx}) => (
  <>
    <PageBg />
    <ComicPanel
      id={`s${idx}`}
      box={def.box}
      segs={def.segs}
      shakes={def.shakes}
      tilt={def.tilt}
      blackUntil={def.blackUntil}
      brightness={def.brightness}
      contrast={def.contrast}
      flicker={def.flicker}
      glitches={def.glitches}
      blur={def.blur}
      fadeIn={def.fadeIn}
    />
    {def.speedLines ? (
      <SpeedLines x={def.box.x} y={def.box.y} w={def.box.w} h={def.box.h} opacity={def.speedLines} />
    ) : null}
    {def.fog ? <Fog opacity={def.fog} /> : null}
    <Vignette strength={0.7} />
    {def.overlay}
    {def.flashAt !== undefined ? <Flash at={def.flashAt} color={def.flashColor} /> : null}
  </>
);

// ---- Audio ----
const sfx = (name: string) => staticFile(`assets/sfx/${name}.wav`);

const SfxAt: React.FC<{at: number; name: string; vol?: number; dur?: number}> = ({at, name, vol = 0.8, dur}) => (
  <Sequence from={sec(at)} durationInFrames={dur ? sec(dur) : sec(5)} layout="none">
    <Audio src={sfx(name)} volume={vol} />
  </Sequence>
);

// Ducking: la música baja bajo los SFX importantes y sube en lo épico.
const musicVolume = (f: number): number => {
  const t = f / FPS;
  const pts: [number, number][] = [
    [0, 0], [1.0, 0.42], [5.8, 0.42], [6.6, 0.18], [7.9, 0.18],
    [8.0, 0.0], [9.6, 0.0], [10.5, 0.2], [14, 0.4], [17.8, 0.45], [18.8, 0.12],
    [21.5, 0.2], [22.5, 0.65], [26.0, 0.7], [26.8, 0.2], [28.5, 0.1], [28.6, 0.0], [29.2, 0.25], [30, 0],
  ];
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return interpolate(t, xs, ys, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
};

export const Trailer: React.FC = () => {
  const frame = useCurrentFrame();
  const endFade = interpolate(frame, [TOTAL_FRAMES - 18, TOTAL_FRAMES - 1], [0, 1], {extrapolateLeft: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {scenes.map((d, i) => (
        <Sequence key={i} from={sec(d.start)} durationInFrames={sec(d.dur)} name={`Escena ${i + 1}`}>
          <Scene def={d} idx={i + 1} />
        </Sequence>
      ))}
      <Sequence from={sec(28.6)} durationInFrames={7} name="Susto final">
        <AbsoluteFill style={{background: '#000'}}>
          <ComicPanel
            id="scare" box={{x: 0, y: 0, w: 1080, h: 1920}} contrast={1.6} brightness={1.5}
            segs={[{from: 0, to: 7, a: {cx: 368, cy: 100, s: 9}, b: {cx: 368, cy: 85, s: 13}}]}
            shakes={[{at: 0, dur: 7, amp: 60}]} glitches={[{at: 0, dur: 7, amp: 36}]}
          />
          <Flash at={0} color="#d11a1a" dur={5} />
        </AbsoluteFill>
      </Sequence>
      <Grain />
      <div style={{position: 'absolute', inset: 0, background: '#000', opacity: endFade}} />

      {/* Música */}
      <Audio src={staticFile('assets/music/drone.wav')} volume={musicVolume} />

      {/* SFX sincronizados al frame con cada onomatopeya / transición */}
      <SfxAt at={3.0} name="whoosh" vol={0.7} />
      <SfxAt at={6.0} name="whoosh" vol={0.4} />
      <SfxAt at={7.0} name="screech" vol={0.9} dur={1.1} />
      <SfxAt at={8.0} name="crash" vol={1.0} dur={1.6} />
      <SfxAt at={8.2} name="tinnitus" vol={0.35} dur={3} />
      <SfxAt at={9.5} name="heartbeat" vol={0.9} dur={3} />
      <Sequence from={sec(10.5)} durationInFrames={sec(3.5)} layout="none">
        <Audio
          src={sfx('static')}
          volume={(f) => interpolate(f, [0, 75, 105], [0.12, 0.2, 0.55], {extrapolateRight: 'clamp'})}
        />
      </Sequence>
      <SfxAt at={12.0} name="footsteps" vol={0.8} dur={3} />
      <SfxAt at={12.0} name="whoosh" vol={0.35} />
      <SfxAt at={13.0} name="whispers" vol={0.6} dur={2.6} />
      <SfxAt at={14.5} name="riser" vol={0.8} dur={4.5} />
      <SfxAt at={15.0} name="siren" vol={0.55} dur={2.0} />
      <SfxAt at={15.0} name="whoosh" vol={0.5} />
      <SfxAt at={19.0} name="stinger" vol={1.0} dur={2.2} />
      <SfxAt at={23.4} name="whispers" vol={0.7} dur={2.6} />
      <SfxAt at={22.0} name="whoosh" vol={0.4} />
      <SfxAt at={22.0} name="heartbeat" vol={0.8} dur={3} />
      <SfxAt at={26.0} name="whoosh" vol={0.6} />
      <SfxAt at={27.0} name="final_chord" vol={0.9} dur={1.6} />
      <SfxAt at={28.6} name="scare" vol={1.0} dur={1.4} />
    </AbsoluteFill>
  );
};
