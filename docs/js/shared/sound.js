/** All sounds are made here with WebAudio. Nothing plays before the first click. */
import { preferences } from "../storage/preferences.js";

let context = null, master = null, musicTimer = null;

function start() {
  if (!context) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    context = new Audio();
    master = context.createGain();
    master.gain.value = preferences.get("volume");
    master.connect(context.destination);
  }
  if (context.state === "suspended" && !document.hidden) context.resume().catch(() => {});
  music();
}
addEventListener("pointerdown", start);
addEventListener("keydown", start);
document.addEventListener("visibilitychange", () => {
  if (context) (document.hidden ? context.suspend() : context.resume()).catch(() => {});
});
preferences.on("change", (key, value) => {
  if (key === "volume" && master) master.gain.setTargetAtTime(value, context.currentTime, 0.03);
  if (key === "music") music();
});

/** One soft note. @param {{type?:OscillatorType, volume?:number, slide?:number, attack?:number}} o */
function note(frequency, at, length, { type = "sine", volume = 0.2, slide = 0, attack = 0.008 } = {}) {
  const t = context.currentTime + at;
  const oscillator = context.createOscillator(), gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, t);
  if (slide) oscillator.frequency.exponentialRampToValueAtTime(frequency * slide, t + length);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  oscillator.connect(gain).connect(master);
  oscillator.start(t);
  oscillator.stop(t + length + 0.05);
}
/** Short filtered noise, for digging and paper. */
function noise(at, length, frequency, volume = 0.2) {
  const t = context.currentTime + at;
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * length), context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2;
  const source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
  source.buffer = buffer;
  filter.type = "bandpass"; filter.frequency.value = frequency; filter.Q.value = 0.8;
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(master);
  source.start(t);
}

const SOUNDS = {
  click: () => note(520, 0, 0.07, { type: "triangle", volume: 0.12 }),
  ready: () => { note(440, 0, 0.12, { type: "triangle" }); note(660, 0.08, 0.18, { type: "triangle" }); },
  /** The dolphin and the sunflower meet. */
  meet: () => [392, 523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.16, 0.5, { type: "sine", volume: 0.15 })),
  join: () => [392, 523, 659].forEach((f, i) => note(f, i * 0.09, 0.3, { type: "triangle", volume: 0.16 })),
  lost: () => { note(392, 0, 0.2, { volume: 0.14 }); note(294, 0.14, 0.35, { volume: 0.14 }); },
  message: () => { note(880, 0, 0.1, { volume: 0.1 }); note(1175, 0.07, 0.16, { volume: 0.1 }); },
  turn: () => { note(587, 0, 0.14, { type: "triangle", volume: 0.16 }); note(784, 0.1, 0.24, { type: "triangle", volume: 0.16 }); },
  hurry: () => note(1000, 0, 0.05, { type: "square", volume: 0.03 }),
  count: () => note(440, 0, 0.12, { type: "square", volume: 0.05 }),
  up: () => note(330, 0, 0.28, { type: "triangle", slide: 2, volume: 0.18 }),
  down: () => note(500, 0, 0.3, { type: "triangle", slide: 0.5, volume: 0.18 }),
  dig: () => { noise(0, 0.12, 700); noise(0.13, 0.14, 500); },
  whoosh: () => noise(0, 0.3, 1600, 0.12),
  tap: () => note(680, 0, 0.06, { type: "triangle", volume: 0.1 }),
  /** Rising notes: `step` 0, 1, 2 … */
  tile: (step = 0) => note(440 * 2 ** ([0, 2, 4, 7, 9][step % 5] / 12 + Math.floor(step / 5)), 0, 0.22, { type: "triangle", volume: 0.15 }),
  wood: () => { noise(0, 0.06, 900, 0.22); note(190, 0, 0.09, { type: "triangle", volume: 0.16 }); },
  paper: () => { noise(0, 0.22, 2600, 0.1); noise(0.16, 0.3, 1900, 0.12); },
  stamp: () => { noise(0, 0.07, 300, 0.4); note(120, 0, 0.12, { volume: 0.25 }); },
  heat: (level = 0) => note([220, 277, 349, 466, 622][level], 0, 0.36, { type: "triangle", slide: level > 2 ? 1.25 : 0.9, volume: 0.17 }),
  /** The five text games */
  glow: (level = 0) => { note(196 * 1.12 ** level, 0, 1.1, { attack: 0.25, volume: 0.12 }); note(294 * 1.12 ** level, 0.12, 1.2, { attack: 0.3, volume: 0.09 }); },
  sealight: () => [262, 330, 392, 523, 659, 784, 1047, 1319].forEach((f, i) => note(f, 0.5 + i * 0.09, 1.8, { attack: 0.06, volume: 0.11 })),
  bubble: () => note(420, 0, 0.14, { slide: 2.1, volume: 0.12 }),
  crunch: () => { [0, 0.09, 0.2].forEach((t) => noise(t, 0.07, 2300, 0.3)); note(740, 0.32, 0.16, { type: "triangle", volume: 0.12 }); },
  hiccup: () => { note(330, 0.9, 0.09, { slide: 2.2, volume: 0.2 }); note(360, 1.5, 0.08, { slide: 2.4, volume: 0.2 }); note(420, 2.1, 1, { slide: 0.3, type: "triangle", volume: 0.16 }); noise(3, 0.12, 240, 0.4); },
  rattle: () => [0, 0.07, 0.14, 0.21].forEach((t, i) => note(900 + (i % 2) * 180, t, 0.05, { type: "square", volume: 0.03 })),
  pin: () => { note(1500, 0, 0.04, { type: "square", volume: 0.05 }); noise(0, 0.04, 600, 0.3); },
  tear: () => { noise(0, 0.32, 3400, 0.2); noise(0.1, 0.3, 2100, 0.16); },
  pen: () => { noise(0, 0.05, 5200, 0.05); noise(0.07, 0.08, 4300, 0.05); },
  gold: () => [523, 659, 988, 1319, 1568].forEach((f, i) => note(f, i * 0.1, 0.9, { volume: 0.12 })),
  squawk: () => { note(880, 0, 0.18, { type: "sawtooth", slide: 1.7, volume: 0.09 }); note(1250, 0.17, 0.34, { type: "sawtooth", slide: 0.45, volume: 0.1 }); },
  /** Weight Game: soft clay, wooden drawers and an old brass scale */
  clay: () => { note(300, 0, 0.13, { slide: 1.7, volume: 0.16 }); note(520, 0.09, 0.1, { slide: 0.75, volume: 0.09 }); },
  drawer: () => { noise(0, 0.2, 520, 0.22); note(140, 0.15, 0.08, { type: "triangle", volume: 0.16 }); },
  drop: () => { note(360, 0, 0.1, { slide: 0.6, volume: 0.16 }); noise(0.05, 0.06, 700, 0.18); },
  thud: () => { noise(0, 0.13, 210, 0.5); note(95, 0, 0.24, { volume: 0.28 }); note(1480, 0.03, 0.7, { volume: 0.05 }); note(2210, 0.03, 0.5, { volume: 0.03 }); },
  creak: () => [0, 0.5, 1.05, 1.7, 2.5].forEach((t, i) => note(240 + (i % 2) * 50, t, 0.34, { type: "sawtooth", slide: i % 2 ? 0.82 : 1.2, volume: 0.022 })),
  /** Popcorn: every piece pops, and a fuller bowl creaks lower and longer. Only the number of pieces decides the sound. */
  popcorn: (pieces = 0) => { noise(0, 0.05, 1800, 0.3); note(360 + (pieces % 4) * 45, 0, 0.09, { slide: 1.9, volume: 0.16 }); },
  strain: (part = 0) => { note(210 - part * 90, 0, 0.25 + part * 0.5, { type: "sawtooth", slide: 1.25, volume: 0.015 + part * 0.03 }); if (part > 0.5) note(160 - part * 60, 0.3, 0.45, { type: "sawtooth", slide: 0.8, volume: 0.035 }); },
  spill: () => { note(520, 0, 0.5, { type: "triangle", slide: 0.25, volume: 0.2 }); for (let i = 0; i < 16; i++) { noise(0.12 + i * 0.07, 0.05, 1200 + (i * 631) % 1900, 0.24); note(300 + (i * 173) % 400, 0.12 + i * 0.07, 0.06, { slide: 1.8, volume: 0.07 }); } },
  ticket: () => { noise(0, 0.1, 3800, 0.16); note(988, 0.08, 0.12, { type: "triangle", volume: 0.1 }); },
  /** Last Letter: a small steam train */
  couple: () => { noise(0, 0.05, 1500, 0.35); note(210, 0, 0.1, { type: "square", volume: 0.06 }); noise(0.1, 0.06, 900, 0.3); note(165, 0.1, 0.16, { type: "square", volume: 0.06 }); },
  whistle: () => [0, 0.34].forEach((t, i) => [587, 740, 880].forEach((f) => note(f, t, i ? 0.7 : 0.24, { attack: 0.04, volume: 0.06 }))),
  steam: () => { noise(0, 0.5, 4200, 0.16); note(220, 0.05, 0.4, { slide: 0.6, volume: 0.1 }); },
  /** Who's More Likely: a glossy quiz show */
  buzzer: () => { note(392, 0, 0.1, { type: "square", volume: 0.05 }); note(784, 0.05, 0.22, { type: "triangle", volume: 0.14 }); },
  drums: () => { for (let i = 0; i < 12; i++) noise(i * 0.06, 0.05, 260, 0.12 + i * 0.02); },
  crown: () => [784, 988, 1175, 1568].forEach((f, i) => note(f, i * 0.07, 0.5, { volume: 0.1 })),
  oops: () => { note(330, 0, 0.2, { type: "square", volume: 0.045 }); note(262, 0.2, 0.42, { type: "square", slide: 0.85, volume: 0.045 }); },
  /** Worst Advice: an old printing house with a cat */
  type: () => [0, 0.08, 0.15, 0.25].forEach((t, i) => { noise(t, 0.03, 2400 + i * 200, 0.3); note(1900, t, 0.02, { type: "square", volume: 0.02 }); }),
  press: () => { noise(0, 0.16, 180, 0.45); note(85, 0, 0.2, { volume: 0.26 }); noise(0.28, 0.3, 2400, 0.1); },
  laugh: (many = 1) => { for (let i = 0; i < many + 2; i++) note(520 - i * 28, i * 0.13, 0.1, { type: "triangle", slide: 1.25, volume: 0.13 }); },
  meow: () => { note(620, 0, 0.2, { type: "sawtooth", slide: 1.45, attack: 0.05, volume: 0.05 }); note(900, 0.18, 0.42, { type: "sawtooth", slide: 0.55, attack: 0.03, volume: 0.05 }); },
  fanfare: () => [392, 523, 659, 784].forEach((f, i) => note(f, i * 0.08, 0.16, { type: "square", volume: 0.045 })),
  found: () => [659, 784, 988, 1319].forEach((f, i) => note(f, i * 0.07, 0.4, { type: "triangle", volume: 0.16 })),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => note(f, i * 0.11, 0.35, { type: "triangle", volume: 0.18 })),
  lose: () => [440, 392, 330].forEach((f, i) => note(f, i * 0.18, 0.4, { volume: 0.15 }))
};

export const sound = {
  /** @param {keyof SOUNDS} name @param {number} [value] some sounds have a pitch */
  play(name, value) {
    if (!context || context.state !== "running" || !preferences.get("sound") || !SOUNDS[name]) return;
    SOUNDS[name](value);
  }
};

/** Quiet, slowly changing music from a five-note scale. */
function music() {
  clearTimeout(musicTimer);
  musicTimer = null;
  if (!context || !preferences.get("music")) return;
  const scale = [262, 294, 330, 392, 440, 523, 587];
  let place = 3, beat = 0;
  const next = () => {
    if (context.state === "running") {
      place = Math.max(0, Math.min(scale.length - 1, place + Math.floor(Math.random() * 5) - 2));
      if (beat % 8 === 0) note(scale[[0, 4, 2, 3][(beat / 8) % 4]] / 2, 0, 3.4, { volume: 0.05, attack: 0.5 });
      if (Math.random() < 0.7) note(scale[place], 0, 1.1, { type: "triangle", volume: 0.035, attack: 0.02 });
      beat = (beat + 1) % 32;
    }
    musicTimer = setTimeout(next, 420);
  };
  next();
}
