/**
 * The landscape around the circuit, one scene per section: paddock, woods, coast, town, grandstands.
 * Pure geometry, no DOM. Everything of one colour is joined into one path, so the page stays light.
 */
import type { Point } from "./circuit";

export type Box = { left: number; top: number; right: number; bottom: number };

type Input = {
  /** Size of the whole page. */
  width: number;
  height: number;
  track: number;
  /** Centre line of the road, from top to bottom. */
  road: (Point & { angle: number })[];
  /** Height at which each scene takes over from the previous one. */
  bounds: number[];
  /** Places with something to read, which scenery must leave free. */
  text: Box[];
};

/** Paint order. Each name has a day and a night colour in Scenery.module.css. */
const PAINTS = [
  "shadow", "hull", "deck", "roofA", "roofAShade", "roofB", "roofBShade", "window", "white", "blue", "orange",
  "cab", "stand", "step", "crowdA", "crowdB", "crowdC", "treeA", "treeB", "treeC", "leaf", "mast", "lamp",
] as const;
export type Paint = (typeof PAINTS)[number];

export type Scenery = {
  grounds: string[];
  /** Edge of the sea, closed along the side of the page. */
  sea: string;
  objects: { paint: Paint; d: string }[];
  /** Centres of the floodlit patches of road. */
  pools: Point[];
};

const n = (value: number) => Math.round(value * 10) / 10;
const circle = (x: number, y: number, r: number) => `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0`;
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export function buildScenery({ width, height, track, road, bounds, text }: Input): Scenery {
  // The same page always gets the same landscape.
  let seed = 20277;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const between = (low: number, high: number) => low + random() * (high - low);
  const pick = <T>(list: readonly T[]) => list[Math.floor(random() * list.length)];

  /** Everything shrinks a little on small screens, but less than the road does. */
  const size = Math.min(1, 0.45 + track / 124);
  const phone = width < 640;
  const verge = track * 1.3;
  const paths = new Map<Paint, string[]>();
  const taken: (Point & { r: number })[] = [];
  const draw = (paint: Paint, d: string) => void (paths.get(paint)?.push(d) ?? paths.set(paint, [d]));
  const ends = [...bounds.slice(1), height];

  /** Index of the first road point at or below a height. The road never climbs. */
  const roadAt = (y: number) => {
    let low = 0;
    let high = road.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (road[middle].y < y) low = middle + 1;
      else high = middle;
    }
    return low;
  };
  const offRoad = (x: number, y: number, reach: number) => {
    for (let i = Math.max(0, roadAt(y - reach) - 1); i < road.length && road[i].y <= y + reach; i++) {
      if (Math.hypot(road[i].x - x, road[i].y - y) < reach) return false;
    }
    return true;
  };
  const offText = (x: number, y: number, r: number) =>
    !text.some((box) => x + r > box.left - 12 && x - r < box.right + 12 && y + r > box.top - 8 && y - r < box.bottom + 8);
  const free = (x: number, y: number, r: number, gap = 0) =>
    offText(x, y, r) && offRoad(x, y, verge + r) && !taken.some((t) => Math.hypot(t.x - x, t.y - y) < t.r + r + gap);

  /** Turns points around an object's own centre into a closed path. */
  const shape = (x: number, y: number, angle: number, points: number[][]) => {
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    return "M" + points.map(([a, b]) => `${n(x + a * cos - b * sin)} ${n(y + a * sin + b * cos)}`).join("L") + "Z";
  };
  const slab = (x: number, y: number, angle: number, x0: number, y0: number, x1: number, y1: number) =>
    shape(x, y, angle, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);

  /** Tries random places in a scene. */
  const scatter = (scene: number, area: number, place: (x: number, y: number) => void) => {
    const [top, bottom] = [bounds[scene], ends[scene]];
    const tries = Math.round((width * (bottom - top)) / (area * size * size));
    for (let i = 0; i < tries; i++) place(between(-10, width + 10), between(top + 30, bottom - 30));
  };

  const tree = (x: number, y: number, r: number) => {
    if (!free(x, y, r, -r * 0.15)) return;
    taken.push({ x, y, r });
    draw("shadow", circle(x + r * 0.35, y + r * 0.45, r));
    draw(pick(["treeA", "treeB", "treeC"] as const), circle(x, y, r));
    draw("leaf", circle(x - r * 0.28, y - r * 0.28, r * 0.48));
  };
  const grove = (x: number, y: number, count: number, spread: number) => {
    for (let i = 0; i < count; i++) {
      tree(x + between(-spread, spread) * size, y + between(-spread, spread) * size, between(9, 25) * size);
    }
  };

  /* Grandstands, set along the road and facing it. */
  const stands = (scene: number, most: number, long: number) => {
    const deep = 50 * size;
    const [from, to] = [roadAt(bounds[scene]), roadAt(ends[scene])];
    let built = 0;
    for (let i = to - 1; i > from && built < most; i -= 2) {
      for (const side of [-1, 1]) {
        const angle = (road[i].angle * Math.PI) / 180;
        const away = angle + (side * Math.PI) / 2;
        const reach = verge + deep / 2 + 6;
        const [x, y] = [road[i].x + Math.cos(away) * reach, road[i].y + Math.sin(away) * reach];
        const parts = Array.from({ length: 7 }, (_, k) => {
          const along = ((k - 3) / 3) * (long / 2 - deep / 2);
          return { x: x + Math.cos(angle) * along, y: y + Math.sin(angle) * along, r: deep / 2 };
        });
        if (parts.some((p) => p.x < deep / 2 || p.x > width - deep / 2 || p.y > height - deep || !free(p.x, p.y, p.r))) continue;
        // A little wider than it is, so neighbours and trees keep their distance.
        taken.push(...parts.map((p) => ({ ...p, r: p.r + 10 })));
        built++;
        const [l, d] = [long / 2, deep / 2];
        draw("shadow", slab(x + 8 * size, y + 10 * size, angle, -l, -d, l, d));
        draw("stand", slab(x, y, angle, -l, -d, l, d));
        const rows = 4;
        for (let row = 0; row < rows; row++) {
          const b = -d + (deep * (row + 0.5)) / rows;
          draw("step", slab(x, y, angle, -l, b + deep / rows / 2 - 1, l, b + deep / rows / 2));
          for (let a = -l + 6; a < l - 4; a += 7.5 * size) {
            if (random() < 0.22) continue;
            const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
            draw(pick(["crowdA", "crowdB", "crowdC"] as const), circle(x + a * cos - b * sin, y + a * sin + b * cos, 2.6 * size));
          }
        }
        break;
      }
    }
  };

  /* 1. Paddock: a stand by the grid, rows of team trucks, a few trees. */
  stands(0, 1, 170 * size);
  let parks = 0;
  scatter(0, 2600, (x, y) => {
    const count = width < 1200 ? 3 : 5;
    const step = 27 * size;
    const reach = 42 * size;
    const spots = Array.from({ length: count }, (_, i) => ({ x: x + (i - (count - 1) / 2) * step, y, r: reach }));
    if (parks >= 3 || spots.some((s) => s.x < 30 || s.x > width - 30 || !free(s.x, s.y, s.r))) return;
    parks++;
    for (const spot of spots) {
      const k = size;
      draw("shadow", slab(spot.x + 6 * k, spot.y + 8 * k, 0, -9 * k, -34 * k, 9 * k, 34 * k));
      draw(pick(["white", "blue", "orange"] as const), slab(spot.x, spot.y, 0, -9 * k, -20 * k, 9 * k, 34 * k));
      draw("cab", slab(spot.x, spot.y, 0, -8 * k, -34 * k, 8 * k, -22 * k));
    }
    taken.push(...spots);
  });
  scatter(0, 42000, (x, y) => grove(x, y, 3, 44));

  /* 2. Woods. */
  scatter(1, 9000, (x, y) => grove(x, y, 5, 52));

  /* 3. Coast: the sea follows the outside of the road. */
  const shore: Point[] = [];
  const rowGap = 24;
  const [coastTop, coastEnd] = [bounds[2] + 20, ends[2] - 20];
  const rows = Math.floor((coastEnd - coastTop) / rowGap);
  const outer = Array.from({ length: rows + 1 }, (_, i) => {
    const y = coastTop + i * rowGap;
    let x = 0;
    for (let k = roadAt(y - 110); k < road.length && road[k].y < y + 110; k++) x = Math.max(x, road[k].x);
    return x + track * 1.75;
  });
  outer.forEach((_, i) => {
    const near = outer.slice(Math.max(0, i - 4), i + 5);
    const calm = near.reduce((sum, value) => sum + value, 0) / near.length;
    // Runs out of the page at both ends of the scene.
    const open = clamp01(Math.min(i, rows - i) / 8);
    shore.push({ x: calm + (1 - open * open * (3 - 2 * open)) * (width + 60 - calm), y: coastTop + i * rowGap });
  });
  const inSea = (x: number, y: number, r: number) => {
    const row = shore[Math.round((y - coastTop) / rowGap)];
    return row ? (x - r > row.x + 6 ? 1 : x + r < row.x - 10 ? -1 : 0) : -1;
  };
  const sea =
    shore.length > 2 ? `M${width + 60} ${n(shore[0].y)}` +
        // Each point pulls the curve, which passes halfway between neighbours: no corners.
        shore.slice(0, -1).map((p, i) => `${i ? "Q" + n(p.x) + " " + n(p.y) + " " : "L"}${n((p.x + shore[i + 1].x) / 2)} ${n((p.y + shore[i + 1].y) / 2)}`).join("") +
        `L${width + 60} ${n(shore[shore.length - 1].y)}Z` : "";

  scatter(2, 2200, (x, y) => {
    const r = 27 * size;
    if (inSea(x, y, r) !== 1 || !free(x, y, r, 26) || x > width - 12) return;
    taken.push({ x, y, r });
    const [angle, k] = [between(-0.5, 0.5), size * between(0.75, 1.1)];
    const hull = [[0, -25], [5, -15], [8, -3], [8, 14], [6, 22], [-6, 22], [-8, 14], [-8, -3], [-5, -15]].map(([a, b]) => [a * k, b * k]);
    draw("shadow", shape(x + 4 * k, y + 6 * k, angle, hull));
    draw("hull", shape(x, y, angle, hull));
    draw("deck", slab(x, y, angle, -4.5 * k, -4 * k, 4.5 * k, 12 * k));
  });
  scatter(2, 5200, (x, y) => {
    const r = 10 * size;
    if (inSea(x, y, r) !== -1) return;
    // Umbrellas on the beach only, so the text side stays calm.
    const inland = x < road[Math.min(road.length - 1, roadAt(y))].x;
    if (inland ? random() < 0.16 : random() < 0.2) return tree(x, y, between(8, 16) * size);
    if ((inland && width >= 640) || !free(x, y, r, 12)) return;
    taken.push({ x, y, r });
    draw("shadow", circle(x + 4 * size, y + 5 * size, r));
    draw("white", circle(x, y, r));
    const paint = pick(["blue", "orange"] as const);
    for (let i = 0; i < 4; i++) {
      const [a, b] = [(i * Math.PI) / 2, (i * Math.PI) / 2 + Math.PI / 4];
      draw(paint, `M${n(x)} ${n(y)}L${n(x + Math.cos(a) * r)} ${n(y + Math.sin(a) * r)}A${n(r)} ${n(r)} 0 0 1 ${n(x + Math.cos(b) * r)} ${n(y + Math.sin(b) * r)}Z`);
    }
  });

  /* 4. Town: houses on a loose street grid. */
  const block = 78 * size;
  // Phones only have room between the paragraphs, so look for it in finer steps.
  for (let y = bounds[3] + block * (phone ? 0.3 : 0.7); y < ends[3] - block * 0.5; y += phone ? block / 6 : block) {
    for (let x = block * 0.2; x < width + block; x += phone ? block * 0.9 : block) {
      if (!phone && random() < 0.14) {
        grove(x, y, 3, 16);
        continue;
      }
      const [px, py] = [x + between(-6, 6), y + between(-6, 6)];
      const [w, h] = [between(21, 28) * size, between(15, 20) * size];
      const r = Math.hypot(w, h);
      if (!free(px, py, r, -6)) continue;
      taken.push({ x: px, y: py, r });
      const angle = -0.1 + (random() < 0.3 ? Math.PI / 2 : 0);
      const [roof, shade] = pick([["roofA", "roofAShade"], ["roofA", "roofAShade"], ["roofB", "roofBShade"]] as const);
      draw("shadow", slab(px + 6 * size, py + 8 * size, angle, -w, -h, w, h));
      draw(roof, slab(px, py, angle, -w, -h, w, 0));
      draw(shade, slab(px, py, angle, -w, 0, w, h));
      for (const a of [-0.5, 0.35]) {
        if (random() < 0.6) draw("window", slab(px, py, angle, a * w, h * 0.3, a * w + 6 * size, h * 0.3 + 6 * size));
      }
    }
  }

  /* 5. Grandstands at the finish. */
  stands(4, phone ? 2 : 5, 170 * size);
  scatter(4, 26000, (x, y) => grove(x, y, 3, 40));

  /* Floodlights along the whole circuit. */
  const pools: Point[] = [];
  let travelled = track * 3;
  let side = 1;
  for (let i = 1; i < road.length; i++) {
    travelled += Math.hypot(road[i].x - road[i - 1].x, road[i].y - road[i - 1].y);
    if (travelled < track * 6.5) continue;
    travelled = 0;
    pools.push({ x: n(road[i].x), y: n(road[i].y) });
    // No room for masts beside the narrow road on phones.
    if (phone) continue;
    side = -side;
    for (const s of [side, -side]) {
      const away = ((road[i].angle + 90 * s) * Math.PI) / 180;
      const reach = verge + 6 * size;
      const [x, y] = [road[i].x + Math.cos(away) * reach, road[i].y + Math.sin(away) * reach];
      if (x < 8 || x > width - 8 || !offText(x, y, 8) || !offRoad(x, y, verge) || taken.some((t) => Math.hypot(t.x - x, t.y - y) < t.r + 4)) continue;
      const back = away + Math.PI;
      draw("shadow", circle(x + 3, y + 4, 5 * size));
      draw("mast", slab(x, y, back, -4 * size, -4 * size, 4 * size, 4 * size));
      draw("mast", slab(x, y, back, 0, -1.5 * size, 20 * size, 1.5 * size));
      draw("lamp", slab(x, y, back, 18 * size, -8 * size, 24 * size, 8 * size));
      break;
    }
  }

  /* Each scene is painted over the one above it, with a gently waving edge. */
  const grounds = bounds.map((top, i) => {
    if (i === 0) return `M0 0H${width}V${height}H0Z`;
    const wave = Math.min(46, width * 0.05) * (i % 2 ? 1 : -1);
    return `M0 ${n(top + wave)}C${n(width * 0.3)} ${n(top - wave * 1.6)} ${n(width * 0.6)} ${n(top + wave * 1.8)} ${width} ${n(top - wave)}V${height}H0Z`;
  });

  return {
    grounds,
    sea,
    objects: PAINTS.flatMap((paint) => (paths.has(paint) ? { paint, d: paths.get(paint)!.join("") } : [])),
    pools,
  };
}
