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
  "paving", "line", "paving2", "shadow", "hull", "deck", "roofA", "roofAShade", "roofB", "roofBShade", "window", "tyre", "white", "blue", "orange",
  "red", "yellow", "shade", "shine", "cab", "rim", "stand", "step", "crowdA", "crowdB", "crowdC", "treeA", "treeB", "treeC", "leaf", "mast", "lamp",
] as const;
export type Paint = (typeof PAINTS)[number];

export type Scenery = {
  grounds: string[];
  /** Edge of the sea, closed along the side of the page. */
  sea: string;
  objects: { paint: Paint; d: string }[];
  /** Centres of the floodlit patches of road. */
  pools: Point[];
  /** Centre of the landing pad, if there was room for one. */
  helicopter?: Point & { size: number };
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
  const blocked: Box[] = [];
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
  // With narrow margins, things cut off by the edge are mere specks: only whole ones there.
  const narrow = width < 1024;
  const whole = (x: number, r: number) => !narrow || (x - r >= 3 && x + r * 1.4 <= width - 3);
  const free = (x: number, y: number, r: number, gap = 0) =>
    whole(x, r) && offText(x, y, r) && offRoad(x, y, verge + r) && !taken.some((t) => Math.hypot(t.x - x, t.y - y) < t.r + r + gap) && !near(blocked, x, y, r + 4);
  const near = (boxes: Box[], x: number, y: number, r: number) =>
    boxes.some((b) => Math.hypot(Math.max(b.left - x, 0, x - b.right), Math.max(b.top - y, 0, y - b.bottom)) < r);
  const freeBox = (box: Box) => {
    const meets = (other: Box, gap: number) =>
      box.right + gap > other.left && box.left - gap < other.right && box.bottom + gap > other.top && box.top - gap < other.bottom;
    if (text.some((b) => meets(b, 14)) || blocked.some((b) => meets(b, 12)) || taken.some((t) => near([box], t.x, t.y, t.r))) return false;
    for (let i = Math.max(0, roadAt(box.top - verge) - 1); i < road.length && road[i].y <= box.bottom + verge; i++) {
      if (near([box], road[i].x, road[i].y, verge)) return false;
    }
    return true;
  };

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

  /* 1. Paddock: a stand by the grid, team compounds, a pit stop, a helicopter, food tents and people. */
  stands(0, 1, 170 * size);
  const k = size;
  let helicopter: Scenery["helicopter"];

  /** Finds free places for a rectangular yard and keeps others out of it. */
  const yards = (most: number, w: number, h: number, build: (x: number, y: number) => void) => {
    const [halfW, halfH] = [(w / 2) * k, (h / 2) * k];
    for (let i = 0, built = 0; i < 700 && built < most; i++) {
      const [x, y] = [between(halfW + 8, width - halfW - 8), between(halfH + 8, ends[0] - halfH - 24)];
      const box = { left: x - halfW, right: x + halfW, top: y - halfH, bottom: y + halfH };
      if (!freeBox(box)) continue;
      blocked.push(box);
      build(x, y);
      built++;
    }
  };
  const person = (x: number, y: number, paint: Paint = pick(["crowdA", "crowdB", "crowdC", "yellow"] as const)) => {
    draw("shadow", circle(x + 2 * k, y + 2.5 * k, 3 * k));
    draw(paint, circle(x, y, 3 * k));
  };
  const people = (x: number, y: number, w: number, h: number, count: number) => {
    for (let i = 0; i < count; i++) person(x + between(-w / 2, w / 2) * k, y + between(-h / 2, h / 2) * k);
  };
  const tyres = (x: number, y: number, rim: Paint) => {
    draw("tyre", circle(x, y, 5.5 * k));
    draw(rim, circle(x, y, 3.6 * k));
    draw("rim", circle(x, y, 2.2 * k));
  };
  /** Slab in the yard's own units, measured from its centre. */
  const part = (paint: Paint, x: number, y: number, x0: number, y0: number, x1: number, y1: number) =>
    draw(paint, slab(x, y, 0, x0 * k, y0 * k, x1 * k, y1 * k));

  // A team's compound: trucks, a striped awning, tyres and guests.
  const trucks = width < 1200 ? 3 : 4;
  const wide = trucks * 28 + 46;
  const teams: [Paint, Paint][] = [["red", "yellow"], ["orange", "white"], ["blue", "white"]];
  yards(width < 1200 ? 1 : 2, wide, 128, (x, y) => {
    const team = teams.pop()!;
    part("paving", x, y, -wide / 2, -64, wide / 2, 64);
    for (let i = 0; i < trucks; i++) {
      const left = -wide / 2 + 10 + i * 28;
      part("shadow", x, y, left + 5, -50, left + 23, 20);
      part(team[i % 2], x, y, left, -42, left + 18, 12);
      part("shade", x, y, left + 9, -42, left + 18, 12);
      part("cab", x, y, left + 1, -56, left + 17, -44);
      if (i) part("line", x, y, left - 6, -56, left - 4.5, 12);
    }
    const stripes = trucks * 3;
    const stripe = (trucks * 28 - 10) / stripes;
    part("shadow", x, y, -wide / 2 + 15, 22, -wide / 2 + 15 + stripes * stripe, 46);
    for (let i = 0; i < stripes; i++) {
      part(i % 2 ? "white" : team[0], x, y, -wide / 2 + 10 + i * stripe, 16, -wide / 2 + 10 + (i + 1) * stripe, 39);
    }
    for (let i = 0; i < 6; i++) {
      tyres(x + (wide / 2 - 20 + (i % 2) * 12) * k, y + (-48 + Math.floor(i / 2) * 13) * k, (["red", "yellow", "white"] as const)[Math.floor(i / 2)]);
    }
    people(x, y + 52 * k, wide - 24, 12, trucks + 3);
    people(x + (wide / 2 - 14) * k, y + 18 * k, 14, 40, 3);
  });

  // A pit stop practice, with the crew around the car.
  yards(1, 128, 84, (x, y) => {
    part("paving", x, y, -64, -42, 64, 42);
    for (const side of [-1, 1]) part("line", x, y, -50, side * 27 - 1, 50, side * 27 + 1);
    part("line", x, y, 48, -28, 50, 28);
    for (const [a, b, l] of [[-21, -13, 14], [-21, 13, 14], [17, -13, 12], [17, 13, 12]]) {
      part("tyre", x, y, a - l / 2, b - 3.5, a + l / 2, b + 3.5);
      // Two mechanics at each wheel, one of them with the next tyre.
      person(x + (a - 4) * k, y + b * 1.65 * k, "blue");
      person(x + (a + 5) * k, y + b * 1.65 * k, "blue");
      tyres(x + (a + 1) * k, y + b * 2.6 * k, "red");
    }
    draw("yellow", shape(x, y, 0, [[-32, -4], [-20, -8], [-2, -8], [6, -4], [32, -1.5], [32, 1.5], [6, 4], [-2, 8], [-20, 8], [-32, 4]].map(([a, b]) => [a * k, b * k])));
    part("cab", x, y, -37, -11, -31, 11);
    part("cab", x, y, 29, -13, 34, 13);
    draw("white", circle(x - 4 * k, y, 3.2 * k));
    person(x + 42 * k, y, "red");
    person(x - 44 * k, y, "blue");
  });

  // The helicopter itself is drawn by the component, because its rotor turns.
  yards(1, 104, 104, (x, y) => {
    draw("paving", circle(x, y, 50 * k));
    for (const [r, paint] of [[43, "line"], [40, "paving2"]] as const) draw(paint, circle(x, y, r * k));
    helicopter = { x: n(x), y: n(y), size: n(k) };
  });

  // Food and merchandise tents.
  const tents = phone ? 2 : 3;
  yards(phone ? 1 : 2, tents * 38 + 6, 66, (x, y) => {
    for (let i = 0; i < tents; i++) {
      const cx = x + (i - (tents - 1) / 2) * 38 * k;
      const cy = y - 14 * k;
      part("shadow", cx, cy, -11, -10, 21, 23);
      part((["red", "yellow", "blue", "orange"] as const)[Math.floor(random() * 4)], cx, cy, -16, -16, 16, 16);
      // Four sides of a pointed roof: one lit, one in shade, white piping between them.
      draw("shade", shape(cx, cy, 0, [[0, 0], [16 * k, 16 * k], [-16 * k, 16 * k]]));
      draw("shine", shape(cx, cy, 0, [[0, 0], [-16 * k, -16 * k], [16 * k, -16 * k]]));
      draw("crowdC", circle(cx, cy, 2.5 * k));
    }
    people(x, y + 20 * k, tents * 34, 18, tents * 4);
  });

  // Strings of flags.
  yards(phone ? 1 : 3, 124, 16, (x, y) => {
    part("line", x, y, -60, -5, 60, -3.5);
    for (let i = 0; i < 10; i++) {
      const a = -58 + i * 12;
      draw((["red", "yellow", "blue", "orange"] as const)[i % 4], shape(x, y, 0, [[a, -4], [a + 9, -4], [a + 4.5, 7]].map(([p, q]) => [p * k, q * k])));
    }
  });

  // Visitors walking around in small groups.
  let groups = 0;
  scatter(0, 9000, (x, y) => {
    if (groups >= (phone ? 3 : 12) || !free(x, y, 13 * k, 4)) return;
    groups++;
    taken.push({ x, y, r: 13 * k });
    people(x, y, 20, 20, 3);
  });
  scatter(0, 30000, (x, y) => grove(x, y, 3, 44));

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
    shore.length > 2 && Math.min(...shore.map((p) => p.x)) < width - 50 ? `M${width + 60} ${n(shore[0].y)}` +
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
  // Narrow screens only have room between the paragraphs, so look for it in finer steps.
  for (let y = bounds[3] + block * (narrow ? 0.3 : 0.7); y < ends[3] - block * 0.5; y += narrow ? block / 6 : block) {
    for (let x = block * 0.2; x < width + block; x += narrow ? block * 0.9 : block) {
      if (!narrow && random() < 0.14) {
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
      if (x < 8 || x > width - 8 || !offText(x, y, 8) || !offRoad(x, y, verge) || near(blocked, x, y, 6) || taken.some((t) => Math.hypot(t.x - x, t.y - y) < t.r + 4)) continue;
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
    helicopter,
  };
}
