/** "Auld Lang Syne" (traditional, public domain) arranged for a small music box. */

export interface Note {
  /** Position and length in beats. */
  at: number;
  beats: number;
  /** MIDI pitch. */
  pitch: number;
  volume: number;
}

export const SECONDS_PER_BEAT = 60 / 84;
export const LOOP_BEATS = 64;

const PITCH: Record<string, number> = { C: 72, D: 74, F: 77, G: 79, A: 81, c: 84, d: 86 };

// Each entry is a note and its length in beats. Both halves begin with a one-beat pickup.
const VERSE = 'C1 F1.5 F.5 F1 A1 G1.5 F.5 G1 A1 F1.5 F.5 A1 c1 d3 d1 c1.5 A.5 A1 F1 G1.5 F.5 G1 A1 F1.5 D.5 D1 C1 F3';
const CHORUS = 'd1 c1.5 A.5 A1 F1 G1.5 F.5 G1 d1 c1.5 A.5 A1 c1 d3 d1 c1.5 A.5 A1 F1 G1.5 F.5 G1 A1 F1.5 D.5 D1 C1 F3';

const F = [53, 60, 65, 69];
const C7 = [48, 58, 64, 67];
const BB = [46, 58, 62, 65];
// Two half-bar chords per bar, eight bars.
const CHORDS = [F, F, C7, C7, F, F, BB, BB, F, F, C7, C7, BB, C7, F, F];

function melody(line: string, start: number, volume: number): Note[] {
  let at = start;
  return line.split(' ').map(token => {
    const note = { at, beats: Number(token.slice(1)), pitch: PITCH[token[0]], volume };
    at += note.beats;
    return note;
  });
}

function accompaniment(start: number): Note[] {
  return CHORDS.flatMap((chord, i) =>
    [0, 1, 2, 3].map(step => ({
      // The final half bar wraps round under the next pickup.
      at: (start + 1 + i * 2 + step * 0.5) % LOOP_BEATS,
      beats: 1.5,
      pitch: chord[step],
      volume: step === 0 ? 0.34 : 0.17,
    })),
  );
}

export const NOTES: readonly Note[] = [
  ...melody(VERSE, 0, 0.6),
  ...melody(CHORUS, 32, 0.6),
  // The chorus is doubled an octave higher.
  ...melody(CHORUS, 32, 0.14).map(n => ({ ...n, pitch: n.pitch + 12 })),
  ...accompaniment(0),
  ...accompaniment(32),
].sort((a, b) => a.at - b.at);

/** Connects a soft echoing room to the destination and returns its input. */
export function createRoom(ctx: BaseAudioContext, destination: AudioNode): GainNode {
  const input = ctx.createGain();
  input.gain.value = 0.32;
  const length = Math.floor(ctx.sampleRate * 2.2);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
  }
  const echo = ctx.createConvolver();
  echo.buffer = impulse;
  const wet = ctx.createGain();
  wet.gain.value = 0.35;
  input.connect(destination);
  input.connect(echo).connect(wet).connect(destination);
  return input;
}

/** Plays one bell-like note: a few sine partials, the higher ones fading faster. */
export function strike(ctx: BaseAudioContext, out: AudioNode, note: Note, time: number) {
  const frequency = 440 * 2 ** ((note.pitch - 69) / 12);
  const ring = 0.9 + note.beats * SECONDS_PER_BEAT;
  for (const [ratio, level, decay] of [[1, 1, 1], [2, 0.28, 0.6], [4, 0.1, 0.25]]) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const end = time + ring * decay;
    osc.frequency.value = frequency * ratio;
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(note.volume * level, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0005, end);
    osc.connect(gain).connect(out);
    osc.start(time);
    osc.stop(end);
  }
}
