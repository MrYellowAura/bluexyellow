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
