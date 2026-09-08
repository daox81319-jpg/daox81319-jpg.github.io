import { Howl, Howler } from "howler";

// Original procedural soundtrack, rendered locally in the browser. There are
// no recordings, tracking requests or remote audio files.
function wav(seconds, sample, rate = 22050) {
  const count = Math.floor(rate * seconds);
  const buffer = new ArrayBuffer(44 + count * 2);
  const view = new DataView(buffer);
  const write = (offset, value) => {
    for (let i = 0; i < value.length; i++)
      view.setUint8(offset + i, value.charCodeAt(i));
  };
  write(0, "RIFF");
  view.setUint32(4, 36 + count * 2, true);
  write(8, "WAVE");
  write(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, "data");
  view.setUint32(40, count * 2, true);
  for (let i = 0; i < count; i++) {
    const value = Math.max(-1, Math.min(1, sample(i / rate)));
    view.setInt16(44 + i * 2, value * 32767, true);
  }
  let binary = "";
  for (const byte of new Uint8Array(buffer)) binary += String.fromCharCode(byte);
  return `data:audio/wav;base64,${btoa(binary)}`;
}

const midi = (note) => 440 * 2 ** ((note - 69) / 12);

function soundtrack() {
  const beat = 60 / 112;
  const duration = beat * 16;
  const chords = [
    [60, 64, 67],
    [57, 60, 64],
    [53, 57, 60],
    [55, 59, 62],
  ];
  const melody = [72, 76, 79, 76, 69, 72, 76, 72, 65, 69, 72, 69, 67, 71, 74, 79];
  return wav(duration, (t) => {
    const wrapped = t % duration;
    const beatIndex = Math.floor(wrapped / beat);
    const withinBeat = (wrapped % beat) / beat;
    const chord = chords[Math.floor(beatIndex / 4)];
    const pad = chord.reduce(
      (sum, note) => sum + Math.sin(Math.PI * 2 * midi(note) * wrapped),
      0,
    ) / 3;
    const bassNote = [48, 45, 41, 43][Math.floor(beatIndex / 4)];
    const bass =
      Math.sin(Math.PI * 2 * midi(bassNote) * wrapped) *
      Math.exp(-2.5 * withinBeat);
    const halfBeat = beat / 2;
    const step = Math.floor(wrapped / halfBeat);
    const noteTime = (wrapped % halfBeat) / halfBeat;
    const pitch = midi(melody[Math.floor(step / 2) % melody.length]);
    const pluck =
      (Math.sin(Math.PI * 2 * pitch * wrapped) +
        0.25 * Math.sin(Math.PI * 4 * pitch * wrapped)) *
      Math.exp(-6 * noteTime) *
      (step % 2 ? 0.28 : 1);
    const kickPhase = wrapped % beat;
    const kick =
      Math.sin(Math.PI * 2 * (72 - 52 * kickPhase) * kickPhase) *
      Math.exp(-18 * kickPhase);
    const hatPhase = wrapped % halfBeat;
    const noise = Math.sin((Math.floor(wrapped * 22050) * 12.9898) % 6.283);
    const hat = noise * Math.exp(-55 * hatPhase);
    return pad * 0.055 + bass * 0.12 + pluck * 0.12 + kick * 0.16 + hat * 0.025;
  });
}

export function createSound() {
  const music = new Howl({
    src: [soundtrack()],
    format: ["wav"],
    loop: true,
    volume: 0.78,
  });
  const engine = new Howl({
    src: [
      wav(
        1,
        (t) =>
          (Math.sin(Math.PI * 2 * 74 * t) +
            0.32 * Math.sin(Math.PI * 2 * 148 * t)) *
          0.12,
      ),
    ],
    format: ["wav"],
    loop: true,
    volume: 0,
  });
  const note = new Howl({
    src: [
      wav(
        0.55,
        (t) =>
          (Math.sin(Math.PI * 2 * 659.25 * t) +
            0.4 * Math.sin(Math.PI * 2 * 987.77 * t)) *
          Math.exp(-8 * t) *
          0.18,
      ),
    ],
    format: ["wav"],
    volume: 0.7,
  });
  let enabled = false;
  let engineId;

  function enable() {
    enabled = true;
    Howler.ctx?.resume();
    if (!music.playing()) music.play();
    if (!engine.playing()) engineId = engine.play();
    note.play();
    return true;
  }
  function disable() {
    enabled = false;
    music.pause();
    engine.pause();
    return false;
  }
  return {
    enable,
    disable,
    toggle() {
      return enabled ? disable() : enable();
    },
    isEnabled() {
      return enabled;
    },
    setDrive(speed, throttle = 0) {
      if (!enabled || engineId == null) return;
      engine.rate(0.72 + Math.min(speed / 18, 1) * 0.85, engineId);
      engine.volume(
        Math.min(0.055 + speed / 120 + Math.abs(throttle) * 0.025, 0.18),
        engineId,
      );
    },
    chime() {
      if (enabled) note.play();
    },
    suspend() {
      music.pause();
      engine.pause();
    },
    resume() {
      if (!enabled) return;
      if (!music.playing()) music.play();
      if (!engine.playing()) engineId = engine.play();
    },
  };
}
