import { GROUND, ScaleSimulation } from './scale-simulation';

describe('ScaleSimulation', () => {
  const run = (sim: ScaleSimulation, seconds: number) => {
    for (let i = 0; i < seconds * 120; i++) sim.step(1 / 120);
  };

  it('starts with 2026 weighing its side down', () => {
    const sim = new ScaleSimulation();
    run(sim, 2);
    expect(sim.hook('left').y).toBeGreaterThan(sim.hook('right').y);
    expect(sim.weighed).toBeFalse();
  });

  it('drops 2027, tips the beam, then lets 2026 fall to the ground', () => {
    const sim = new ScaleSimulation();
    while (!sim.weighed) sim.step(1 / 120);
    expect(sim.landed).toBeFalse();
    run(sim, 4);
    expect(sim.hook('right').y).toBeGreaterThan(sim.hook('left').y);
    expect(sim.landed).toBeTrue();
    expect(sim.oldYear.y).toBeLessThan(GROUND);
    expect(sim.oldYear.y).toBeGreaterThan(sim.newYear.y + 300);
  });
});
