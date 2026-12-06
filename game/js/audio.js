// The Sunrise Loaf — generated sound effects (WebAudio, no audio files).

let ctx = null;
let muted = false;
let ambience = null;

export function isMuted() { return muted; }
export function setMuted(value) {
  muted = value;
  if (ambience) ambience.gain.gain.value = muted ? 0 : 0.035;
}

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    startTrainAmbience();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = "sine", vol = 0.16, slideTo = null) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const t = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}

function noiseBurst(start, dur, vol, filterFreq) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass"; filter.frequency.value = filterFreq;
  const gain = ac.createGain(); gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(ac.currentTime + start);
}

// A soft rail rhythm under everything: two low thumps, repeating.
function startTrainAmbience() {
  const ac = ctx;
  const gain = ac.createGain();
  gain.gain.value = muted ? 0 : 0.035;
  gain.connect(ac.destination);
  ambience = { gain };
  const thump = () => {
    if (!ctx) return;
    for (const at of [0, 0.16]) {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      const t = ac.currentTime + at;
      osc.type = "sine"; osc.frequency.setValueAtTime(64, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.12);
      g.gain.setValueAtTime(0.9, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(g).connect(gain);
      osc.start(t); osc.stop(t + 0.16);
    }
    ambience.timer = setTimeout(thump, 1150);
  };
  thump();
}

export function playSound(name) {
  switch (name) {
    case "click": tone(660, 0, 0.07, "triangle", 0.08); break;
    case "talk": tone(420, 0, 0.09, "triangle", 0.07); tone(520, 0.07, 0.09, "triangle", 0.06); break;
    case "pickup": tone(523, 0, 0.1, "triangle", 0.12); tone(784, 0.08, 0.14, "triangle", 0.12); break;
    case "success":
      tone(523, 0, 0.14, "triangle", 0.13);
      tone(659, 0.1, 0.14, "triangle", 0.13);
      tone(784, 0.2, 0.22, "triangle", 0.14);
      break;
    case "door": noiseBurst(0, 0.28, 0.12, 700); tone(180, 0.05, 0.2, "sine", 0.08, 120); break;
    case "step": noiseBurst(0, 0.09, 0.1, 900); noiseBurst(0.13, 0.09, 0.09, 900); break;
    case "fire": noiseBurst(0, 0.7, 0.2, 1400); tone(140, 0, 0.5, "sawtooth", 0.04, 90); break;
    case "oven": noiseBurst(0, 0.4, 0.08, 500); break;
    case "water":
      noiseBurst(0, 0.55, 0.1, 2400);
      tone(880, 0.1, 0.16, "sine", 0.05, 1320);
      break;
    case "bell":
      tone(1568, 0, 0.9, "sine", 0.16);
      tone(2093, 0, 0.7, "sine", 0.08);
      tone(1568, 0.45, 0.9, "sine", 0.13);
      break;
    default: tone(520, 0, 0.08, "triangle", 0.07);
  }
}
