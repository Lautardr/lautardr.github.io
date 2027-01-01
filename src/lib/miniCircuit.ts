/**
 * Small circuits for the project cards. The layouts are original, drawn the way real ones are:
 * straights joined by corners of different sizes. Each point is [x, y, corner radius] on a 320 x 180 card.
 */
type Corner = [x: number, y: number, radius: number];

/** `middle` is the centre of the free space inside, where the project's drawing goes. */
type Layout = { middle: [x: number, y: number]; corners: Corner[] };

const LAYOUTS = {
  /** A main straight, then a twisty infield. */
  infield: {
    middle: [148, 102],
    corners: [[62, 156, 18], [254, 156, 18], [280, 122, 13], [246, 102, 11], [250, 72, 12], [290, 54, 14], [266, 26, 14], [196, 28, 16], [176, 54, 12], [140, 56, 12], [112, 30, 16], [70, 46, 20], [32, 104, 24]],
  },
  /** Two long straights broken by chicanes. */
  speedway: {
    middle: [156, 102],
    corners: [[36, 142, 18], [62, 160, 16], [226, 142, 8], [238, 156, 8], [282, 146, 18], [290, 94, 20], [232, 72, 16], [218, 34, 14], [182, 24, 16], [164, 54, 10], [142, 44, 10], [126, 62, 14], [88, 64, 14], [78, 34, 13], [48, 32, 16], [34, 80, 24]],
  },
  /** Fast esses that flow from one side to the other. */
  esses: {
    middle: [190, 75],
    corners: [[34, 112, 20], [54, 156, 20], [114, 156, 14], [138, 122, 14], [168, 148, 14], [196, 120, 14], [226, 150, 16], [284, 142, 20], [296, 96, 18], [254, 80, 11], [270, 44, 15], [234, 24, 18], [118, 28, 15], [132, 62, 11], [94, 82, 14], [52, 60, 18]],
  },
  /** Out and back, with tight hairpins. */
  hairpins: {
    middle: [182, 62],
    corners: [[52, 22, 16], [264, 22, 20], [294, 60, 18], [264, 104, 16], [140, 100, 11], [134, 125, 11], [220, 126, 14], [290, 126, 15], [276, 160, 15], [124, 154, 14], [100, 128, 11], [78, 158, 13], [44, 156, 16], [30, 122, 18], [66, 98, 11], [60, 70, 11], [32, 54, 16]],
  },
  /** A street circuit: short straights and square corners. */
  street: {
    middle: [145, 105],
    corners: [[36, 98, 16], [54, 42, 18], [104, 22, 16], [130, 52, 11], [166, 34, 11], [192, 58, 12], [270, 30, 18], [296, 64, 18], [272, 102, 13], [226, 94, 11], [216, 120, 13], [262, 136, 11], [240, 160, 11], [90, 156, 16], [76, 116, 10], [52, 134, 12]],
  },
} satisfies Record<string, Layout>;

export type CircuitName = keyof typeof LAYOUTS;

export type MiniCircuit = {
  road: string;
  middle: { x: number; y: number };
  /** Middle of the longest straight, and its direction in degrees. */
  start: { x: number; y: number; angle: number };
};

const n = (value: number) => Math.round(value * 10) / 10;

/** Projects without a layout of their own always get the same one, chosen from their name. */
function choose(title: string): Layout {
  let hash = 0;
  for (const letter of title) hash = (hash * 31 + letter.charCodeAt(0)) >>> 0;
  const layouts: Layout[] = Object.values(LAYOUTS);
  const layout = layouts[hash % layouts.length];
  return (hash >> 4) % 2 
    ? { middle: [320 - layout.middle[0], layout.middle[1]], corners: layout.corners.map(([x, y, r]) => [320 - x, y, r]) }
    : layout;
}

export function miniCircuit(title: string, name?: CircuitName): MiniCircuit {
  const { middle, corners: layout }: Layout = name ? LAYOUTS[name] : choose(title);
  const at = (i: number) => layout[(i + layout.length) % layout.length];

  const corners = layout.map(([x, y, radius], i) => {
    const [[ax, ay], [bx, by]] = [at(i - 1), at(i + 1)];
    const [before, after] = [Math.hypot(ax - x, ay - y), Math.hypot(bx - x, by - y)];
    const [ux, uy, vx, vy] = [(ax - x) / before, (ay - y) / before, (bx - x) / after, (by - y) / after];
    const inside = Math.acos(Math.max(-1, Math.min(1, ux * vx + uy * vy)));
    // Never more than half a straight, so neighbouring corners can't overlap.
    const cut = Math.min(radius / Math.tan(inside / 2), before * 0.49, after * 0.49);
    const r = cut * Math.tan(inside / 2);
    return {
      from: { x: x + ux * cut, y: y + uy * cut },
      to: { x: x + vx * cut, y: y + vy * cut },
      arc: `A${n(r)} ${n(r)} 0 0 ${ux * vy - uy * vx < 0 ? 1 : 0} ${n(x + vx * cut)} ${n(y + vy * cut)}`,
    };
  });

  const straights = corners.map(({ to }, i) => ({ a: to, b: corners[(i + 1) % corners.length].from }));
  const length = ({ a, b }: (typeof straights)[number]) => Math.hypot(b.x - a.x, b.y - a.y);
  const longest = straights.reduce((best, straight) => (length(straight) > length(best) ? straight : best));
  const { a, b } = longest;

  return {
    // Starts at the line, so a lap does too.
    road: (() => {
      const first = (straights.indexOf(longest) + 1) % corners.length;
      const lap = [...corners.slice(first), ...corners.slice(0, first)];
      return `M${n((a.x + b.x) / 2)} ${n((a.y + b.y) / 2)}${lap.map(({ from, arc }) => `L${n(from.x)} ${n(from.y)}${arc}`).join("")}Z`;
    })(),
    middle: { x: middle[0], y: middle[1] },
    start: { x: n((a.x + b.x) / 2), y: n((a.y + b.y) / 2), angle: n((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI) },
  };
}
