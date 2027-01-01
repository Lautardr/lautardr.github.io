/**
 * Small circuits for the project cards. The layouts are original, drawn the way real ones are:
 * straights joined by corners of different sizes. Each point is [x, y, corner radius] on a 320 x 180 card.
 */
type Corner = [x: number, y: number, radius: number];

const LAYOUTS = {
  /** A main straight, then a twisty infield. */
  infield: [[70, 152, 16], [250, 152, 18], [270, 114, 12], [236, 98, 11], [240, 66, 12], [284, 52, 14], [262, 26, 14], [176, 30, 18], [158, 72, 13], [198, 94, 11], [178, 122, 11], [112, 116, 14], [104, 62, 16], [66, 38, 18], [38, 70, 20], [46, 134, 20]],
  /** Two long straights broken by chicanes. */
  speedway: [[36, 138, 18], [62, 156, 16], [226, 134, 8], [238, 148, 8], [282, 138, 18], [288, 92, 20], [232, 74, 16], [218, 38, 14], [180, 28, 16], [164, 62, 10], [144, 54, 10], [132, 86, 16], [84, 78, 14], [78, 44, 13], [48, 38, 16], [34, 80, 24]],
  /** Fast esses that flow from one side to the other. */
  esses: [[38, 110, 20], [58, 148, 20], [116, 144, 14], [138, 112, 14], [168, 136, 14], [196, 106, 14], [226, 138, 16], [284, 130, 20], [292, 88, 18], [252, 76, 11], [264, 44, 15], [226, 24, 18], [118, 32, 15], [130, 66, 11], [96, 84, 14], [56, 62, 18]],
  /** Out and back, with tight hairpins. */
  hairpins: [[52, 26, 16], [262, 26, 20], [288, 54, 16], [262, 82, 15], [128, 74, 12], [120, 101, 12], [220, 108, 14], [288, 118, 16], [274, 154, 18], [172, 148, 14], [150, 126, 9], [130, 150, 12], [60, 156, 20], [32, 124, 18], [64, 98, 11], [58, 70, 11], [32, 54, 16]],
  /** A street circuit: short straights and square corners. */
  street: [[42, 98, 16], [62, 42, 18], [110, 26, 16], [134, 56, 11], [166, 38, 11], [192, 62, 12], [270, 34, 18], [294, 66, 18], [270, 102, 13], [222, 92, 11], [204, 120, 13], [252, 138, 11], [230, 158, 11], [98, 152, 16], [84, 114, 10], [60, 132, 12]],
} satisfies Record<string, Corner[]>;

export type CircuitName = keyof typeof LAYOUTS;

export type MiniCircuit = {
  road: string;
  /** The sharper corners, which get kerbs. */
  kerbs: string;
  /** Middle of the longest straight, and its direction in degrees. */
  start: { x: number; y: number; angle: number };
};

const n = (value: number) => Math.round(value * 10) / 10;

/** Projects without a layout of their own always get the same one, chosen from their name. */
function choose(title: string): Corner[] {
  let hash = 0;
  for (const letter of title) hash = (hash * 31 + letter.charCodeAt(0)) >>> 0;
  const layouts: Corner[][] = Object.values(LAYOUTS);
  const layout = layouts[hash % layouts.length];
  return (hash >> 4) % 2 ? layout.map(([x, y, r]): Corner => [320 - x, y, r]) : layout;
}

export function miniCircuit(title: string, name?: CircuitName): MiniCircuit {
  const layout: Corner[] = name ? LAYOUTS[name] : choose(title);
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
      turn: Math.PI - inside,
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
    kerbs: corners.filter(({ turn }) => turn > 1.1).map(({ from, arc }) => `M${n(from.x)} ${n(from.y)}${arc}`).join(""),
    start: { x: n((a.x + b.x) / 2), y: n((a.y + b.y) / 2), angle: n((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI) },
  };
}
