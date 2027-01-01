/** Draws a small closed circuit from a string. The same name always gives the same circuit. */
export function miniCircuit(seed: string, width = 320, height = 180): string {
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  const random = () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };

  const count = 7 + Math.floor(random() * 4);
  const turn = random() * Math.PI * 2;
  const points = Array.from({ length: count }, (_, i) => {
    const angle = ((i + (random() - 0.5) * 0.5) / count) * Math.PI * 2 + turn;
    const radius = random() < 0.4 ? 0.38 + random() * 0.2 : 0.8 + random() * 0.2;
    return [
      width / 2 + Math.cos(angle) * radius * (width / 2 - 34),
      height / 2 + Math.sin(angle) * radius * (height / 2 - 24),
    ];
  });

  const at = (i: number) => points[(i + count) % count];
  const n = (value: number) => value.toFixed(1);
  let d = `M${n(points[0][0])} ${n(points[0][1])}`;
  for (let i = 0; i < count; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${n(p1[0] + (p2[0] - p0[0]) / 6)} ${n(p1[1] + (p2[1] - p0[1]) / 6)} ${n(p2[0] - (p3[0] - p1[0]) / 6)} ${n(p2[1] - (p3[1] - p1[1]) / 6)} ${n(p2[0])} ${n(p2[1])}`;
  }
  return `${d}Z`;
}
