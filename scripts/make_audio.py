"""Sintetiza SFX y música de terror ambiental (sin material con derechos de autor)."""
import numpy as np, wave, os

SR = 44100
rng = np.random.default_rng(7)
OUT_SFX = "public/assets/sfx"
OUT_MUS = "public/assets/music"
os.makedirs(OUT_SFX, exist_ok=True)
os.makedirs(OUT_MUS, exist_ok=True)


def t(d):
    return np.arange(int(SR * d)) / SR


def save(path, x, gain=0.9):
    x = np.asarray(x, dtype=np.float64)
    m = np.max(np.abs(x)) or 1.0
    x = x / m * gain
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.zeros_like(x); s = 0.0
    for i, v in enumerate(x):
        s = (1 - a) * v + a * s; y[i] = s
    return y


def hp(x, fc):
    return x - lp(x, fc)


def env(n, a, d_tau):
    e = np.ones(n); na = max(1, int(a * SR))
    e[:na] = np.linspace(0, 1, na)
    k = np.arange(n - na) / SR
    e[na:] = np.exp(-k / d_tau)
    return e


def noise(d):
    return rng.standard_normal(int(SR * d))


def fade(x, ms=15):
    n = int(SR * ms / 1000); x = x.copy()
    x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
    return x


# --- whoosh (transición) ---
d = 0.7; tt = t(d)
w = noise(d)
w = lp(w, 2500) * np.sin(np.pi * tt / d) ** 2
w = hp(w, 400)
save(f"{OUT_SFX}/whoosh.wav", fade(w))

# --- derrape de neumático ---
d = 1.0; tt = t(d)
f = 1400 + 500 * np.sin(2 * np.pi * 6 * tt) + 600 * tt
ph = 2 * np.pi * np.cumsum(f) / SR
s = np.sign(np.sin(ph)) * 0.4 + np.sin(2 * ph) * 0.3 + hp(noise(d), 1500) * 0.4
s *= np.minimum(1, tt * 8) * np.minimum(1, (d - tt) * 6)
save(f"{OUT_SFX}/screech.wav", fade(s))

# --- choque / impacto ---
d = 1.6; tt = t(d)
boom = np.sin(2 * np.pi * (70 * np.exp(-tt * 2.5) + 28) * tt) * np.exp(-tt * 3.2)
crunch = hp(noise(d), 800) * np.exp(-tt * 9) + lp(noise(d), 1800) * np.exp(-tt * 4)
save(f"{OUT_SFX}/crash.wav", fade(boom * 1.3 + crunch * 0.9))

# --- latidos ---
d = 3.0; tt = t(d); hb = np.zeros_like(tt)
for start in np.arange(0.1, d, 0.9):
    for off, amp in ((0, 1.0), (0.28, 0.7)):
        i = int((start + off) * SR)
        n = int(0.22 * SR)
        if i + n > len(hb): continue
        k = np.arange(n) / SR
        hb[i:i + n] += amp * np.sin(2 * np.pi * 55 * k) * np.exp(-k * 18)
save(f"{OUT_SFX}/heartbeat.wav", fade(hb))

# --- estática de radio ---
d = 3.5; tt = t(d)
s = hp(lp(noise(d), 5000), 300)
gate = (np.sin(2 * np.pi * 7.3 * tt) + np.sin(2 * np.pi * 3.1 * tt + 1) > -0.6).astype(float)
gate = lp(gate, 40)
save(f"{OUT_SFX}/static.wav", fade(s * gate * (0.4 + 0.6 * np.minimum(1, tt / d))), 0.7)

# --- pasos lentos ---
d = 3.0; tt = t(d); st = np.zeros_like(tt)
for start in (0.2, 0.95, 1.7, 2.45):
    i = int(start * SR); n = int(0.18 * SR); k = np.arange(n) / SR
    st[i:i + n] += lp(noise(0.18), 700) * np.exp(-k * 22) + np.sin(2 * np.pi * 80 * k) * np.exp(-k * 30)
save(f"{OUT_SFX}/footsteps.wav", fade(st))

# --- sirena (alarma aérea) ---
d = 4.0; tt = t(d)
f = 380 + 220 * (0.5 - 0.5 * np.cos(2 * np.pi * tt / 3.5))
ph = 2 * np.pi * np.cumsum(f) / SR
sir = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)) * np.minimum(1, tt * 2) * np.minimum(1, (d - tt) * 1.5)
save(f"{OUT_SFX}/siren.wav", fade(lp(sir, 3000)))

# --- golpe de orquesta / stinger ---
d = 2.2; tt = t(d)
st = sum(np.sin(2 * np.pi * f * tt + np.sin(2 * np.pi * 5 * tt)) for f in (73.4, 110.0, 146.8, 155.6, 220.0)) * np.exp(-tt * 1.6)
st += hp(noise(d), 600) * np.exp(-tt * 14) * 1.2
st += np.sin(2 * np.pi * 45 * tt) * np.exp(-tt * 3) * 2
save(f"{OUT_SFX}/stinger.wav", fade(st))

# --- acorde final ---
d = 3.5; tt = t(d)
ch = sum(np.sin(2 * np.pi * f * tt) * (1 / (1 + i)) for i, f in enumerate((55, 82.4, 98.0, 130.8, 164.8)))
ch += 0.5 * np.sin(2 * np.pi * 440 * tt) * np.exp(-tt * 1.2)
ch *= env(len(tt), 0.03, 1.8)
save(f"{OUT_SFX}/final_chord.wav", fade(ch))

# --- música: drone de terror ambiental, 30 s ---
d = 30.0; tt = t(d)
lfo = 0.5 + 0.5 * np.sin(2 * np.pi * 0.11 * tt)
dr = (np.sin(2 * np.pi * 41.2 * tt) + 0.6 * np.sin(2 * np.pi * 61.7 * tt + 0.7 * np.sin(2 * np.pi * 0.2 * tt))
      + 0.4 * np.sin(2 * np.pi * 98.0 * tt) * lfo)
pad = lp(noise(d), 400) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * tt))
metal = np.sin(2 * np.pi * 622 * tt) * 0.05 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.3 * tt)) * np.clip(tt - 12, 0, 1)
pulse = np.sin(2 * np.pi * 36 * tt) * (np.sin(2 * np.pi * 1.1 * tt) > 0.2) * np.clip((tt - 19) / 3, 0, 1) * 0.6
mus = (dr * 0.7 + pad * 3.0 + metal + pulse) * np.minimum(1, tt / 1.5) * np.minimum(1, (d - tt) / 1.5)
save(f"{OUT_MUS}/drone.wav", mus, 0.8)
print("audio ok")


# ================= Extras de terror =================
def bp(x, lo, hi):
    return lp(hp(x, lo), hi)

# riser de tensión (4.5 s): tonos disonantes con trémolo que suben + ruido filtrado
d = 4.5; tt = t(d)
k = tt / d
f1 = 220 * (1 + 1.2 * k ** 2); f2 = f1 * 1.0595 * 1.5  # intervalo disonante
ph1 = 2 * np.pi * np.cumsum(f1) / SR; ph2 = 2 * np.pi * np.cumsum(f2) / SR
trem = 0.5 + 0.5 * np.sin(2 * np.pi * (4 + 14 * k) * tt)
ris = (np.sin(ph1) + 0.8 * np.sin(ph2)) * trem * 0.6 + bp(noise(d), 500, 6000) * (k ** 2) * 1.2
ris += np.sin(2 * np.pi * (30 + 40 * k) * tt) * 1.0
ris *= np.minimum(1, tt / 0.8) * np.minimum(1, (d - tt) * 20)
save(f"{OUT_SFX}/riser.wav", ris)

# tinnitus tras el choque (3 s)
d = 3.0; tt = t(d)
tin = (np.sin(2 * np.pi * 4200 * tt) + 0.6 * np.sin(2 * np.pi * 5300 * tt)) * np.exp(-tt * 0.5)
tin *= np.minimum(1, tt * 20)
save(f"{OUT_SFX}/tinnitus.wav", fade(tin, 60), 0.5)

# susurros (2.6 s): ruido con formantes y envolvente silábica
d = 2.6; tt = t(d)
base = bp(noise(d), 1800, 5500) + 0.6 * bp(noise(d), 800, 1500)
syl = np.zeros_like(tt)
for s0 in (0.1, 0.55, 1.05, 1.5, 2.0):
    m = (tt > s0) & (tt < s0 + 0.35)
    syl[m] = np.sin(np.pi * (tt[m] - s0) / 0.35) ** 2 * rng.uniform(0.5, 1)
save(f"{OUT_SFX}/whispers.wav", fade(base * syl), 0.7)

# susto final: grito distorsionado + golpe (1.4 s)
d = 1.4; tt = t(d)
f = 900 + 1800 * np.exp(-tt * 3) + 200 * np.sin(2 * np.pi * 30 * tt)
ph = 2 * np.pi * np.cumsum(f) / SR
scr = np.tanh(4 * (np.sin(ph) + 0.6 * np.sin(2.01 * ph) + 0.4 * np.sin(3.03 * ph)))
scr += bp(noise(d), 1200, 7000) * 0.8
scr *= np.exp(-tt * 1.8) * np.minimum(1, tt * 400)
scr += np.sin(2 * np.pi * (60 * np.exp(-tt * 5) + 30) * tt) * np.exp(-tt * 4) * 2.5
save(f"{OUT_SFX}/scare.wav", fade(np.tanh(scr * 0.8)), 0.95)
print("extras ok")
