import { LOOP_BEATS, NOTES, SECONDS_PER_BEAT, createRoom, strike } from './auld-lang-syne';

describe('Auld Lang Syne', () => {
  it('fills the loop exactly, so it repeats without a gap', () => {
    const lead = NOTES.filter(n => n.volume === 0.6);
    let at = 0;
    for (const note of lead) {
      expect(note.at).toBe(at);
      at += note.beats;
    }
    expect(at).toBe(LOOP_BEATS);
    expect(NOTES.every(n => n.pitch > 0 && n.at < LOOP_BEATS)).toBeTrue();
  });

  it('is audible throughout and does not clip', async () => {
    const SECTION = 16;
    const LEAD_IN = 3; // Earlier notes that are still ringing when the section starts.
    const rate = 22050;

    const peakOf = async (from: number) => {
      const start = from - LEAD_IN;
      const ctx = new OfflineAudioContext(1, Math.ceil((SECTION + LEAD_IN) * SECONDS_PER_BEAT * rate), rate);
      const room = createRoom(ctx, ctx.destination);
      for (const note of NOTES) {
        if (note.at >= start && note.at < from + SECTION) strike(ctx, room, note, (note.at - start) * SECONDS_PER_BEAT);
      }
      const samples = (await ctx.startRendering()).getChannelData(0);
      return samples.reduce((peak, s) => Math.max(peak, Math.abs(s)), 0);
    };

    const peaks = await Promise.all([0, 16, 32, 48].map(peakOf));
    console.log('music peak levels', peaks.map(p => p.toFixed(2)).join(' '));
    for (const peak of peaks) {
      expect(peak).toBeGreaterThan(0.1);
      expect(peak).toBeLessThan(1);
    }
  });
});
