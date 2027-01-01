/**
 * Geometry for the page-long circuit. Pure functions, no DOM:
 * empty lanes in, one path and a scroll-to-distance table out.
 */
export type Rect = { x: number; y: number; width: number; height: number };
export type Point = { x: number; y: number };

export type Circuit = {
  /** SVG path data, shared by the drawing and by the car's offset-path. */
  path: string;
  /** Kerbs along both edges of the tight corners. */
  kerbs: string[];
  /** Tyre marks through the same corners: two lines each, and the share of the path where they begin and end. */
  marks: { paths: string[]; from: number; to: number }[];
  /** Where each sector begins, and the side with room for its label. */
  sectors: (Point & { labelSide: 1 | -1 })[];
  start: Point;
  finish: Point;
  /** Share of the path covered at evenly spaced scroll positions, from 0 to 1. */
  progress: number[];
  /** Points along the path, for placing the car from a script. */
  samples: Sample[];
};

type Segment = [Point, Point, Point, Point];
type Sample = Point & { distance: number; angle: number };

/** How far each bend swings out (-1 to 1), so the lanes don't look like a sine wave. */
const SWINGS = [0.95, -0.9, 0.35, -1, 1, -0.45, 0.85, -0.95, 0.55, -1];
const STEPS = 28;
const TABLE = 160;

const round = (value: number) => Math.round(value * 10) / 10;

function bezier([a, b, c, d]: Segment, t: number): Point {
  const u = 1 - t;
  const mix = (k: "x" | "y") =>
    u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k];
  return { x: mix("x"), y: mix("y") };
}

/** S-curve that leaves and arrives vertically. A high `pull` flattens its middle. */
function bend(from: Point, to: Point, pull: number): Segment {
  const reach = (to.y - from.y) * pull;
  return [from, { x: from.x, y: from.y + reach }, { x: to.x, y: to.y - reach }, to];
}

export function buildCircuit(lanes: Rect[], trackWidth: number, scrollRange: number): Circuit {
  const segments: Segment[] = [];
  const sectorStarts: number[] = [];
  let pen: Point | undefined;
  let swing = 0;

  const go = (to: Point, pull: number) => {
    if (pen) segments.push(bend(pen, to, pull));
    pen = to;
  };

  lanes.forEach((lane, index) => {
    const isLast = index === lanes.length - 1;
    const middle = lane.x + lane.width / 2;
    const room = Math.max(0, lane.width / 2 - trackWidth * 0.75);
    const top = lane.y + (index === 0 ? trackWidth * 1.6 : 0);
    const bottom = lane.y + lane.height - (isLast ? trackWidth * 1.5 : 0);
    const nextX = () => middle + room * SWINGS[swing++ % SWINGS.length];

    // Cross over from the previous lane, inside the gap between the two sections.
    go({ x: nextX(), y: top }, 0.82);
    sectorStarts[index] = segments.length;

    // The grid and the finish sit on short straights.
    const straight = trackWidth * (index === 0 ? 1.6 : 0.5);
    go({ x: pen!.x, y: top + straight }, 0.33);

    const end = bottom - (isLast ? trackWidth * 2.5 : 0);
    const length = end - pen!.y;
    const bends = Math.max(1, Math.round(length / Math.max(room * 1.25, trackWidth * 3.6)));
    const from = pen!.y;
    for (let i = 1; i <= bends; i++) {
      const x = nextX();
      // Gentle bends stay round, wide ones sweep across.
      const slope = Math.abs(x - pen!.x) / (length / bends);
      go({ x, y: from + (length * i) / bends }, Math.min(0.74, 0.42 + slope * 0.36));
    }
    if (isLast) go({ x: pen!.x, y: bottom }, 0.33);
  });

  const samples = sample(segments);
  const total = samples[samples.length - 1].distance;
  const at = (segment: number) => samples[Math.min(segment * STEPS, samples.length - 1)];

  return {
    path:
      `M${round(segments[0][0].x)} ${round(segments[0][0].y)}` +
      segments
        .map(([, b, c, d]) => `C${[b.x, b.y, c.x, c.y, d.x, d.y].map(round).join(" ")}`)
        .join(""),
    ...findCorners(samples, trackWidth),
    sectors: sectorStarts.map((segment, i) => {
      const { x, y } = at(segment);
      return { x, y, labelSide: x > lanes[i].x + lanes[i].width / 2 ? -1 : 1 };
    }),
    start: at(0),
    finish: samples[samples.length - 1],
    progress: progressTable(samples, total, scrollRange),
    samples,
  };
}

function sample(segments: Segment[]): Sample[] {
  const samples: Sample[] = [{ ...segments[0][0], distance: 0, angle: 90 }];
  for (const segment of segments) {
    for (let i = 1; i <= STEPS; i++) {
      const point = bezier(segment, i / STEPS);
      const last = samples[samples.length - 1];
      const dx = point.x - last.x;
      const dy = point.y - last.y;
      samples.push({
        ...point,
        distance: last.distance + Math.hypot(dx, dy),
        angle: (Math.atan2(dy, dx) * 180) / Math.PI,
      });
    }
  }
  return samples;
}

/** Runs of samples that turn faster than the limit become kerbed corners. */
function findCorners(samples: Sample[], trackWidth: number): Pick<Circuit, "kerbs" | "marks"> {
  const kerbs: string[] = [];
  const marks: Circuit["marks"] = [];
  const total = samples[samples.length - 1].distance;
  /** A line beside the centre of the road. */
  const beside = (points: Sample[], side: number) =>
    "M" +
    points
      .map((p) => {
        const normal = ((p.angle + 90) * Math.PI) / 180;
        return `${round(p.x + Math.cos(normal) * side)} ${round(p.y + Math.sin(normal) * side)}`;
      })
      .join("L");
  const offset = trackWidth * 0.61;
  let run: Sample[] = [];
  const close = () => {
    const length = run.length > 1 ? run[run.length - 1].distance - run[0].distance : 0;
    if (length > trackWidth * 0.8) {
      kerbs.push(beside(run, offset), beside(run, -offset));
      // As wide apart as the car's wheels.
      marks.push({
        paths: [beside(run, trackWidth * 0.23), beside(run, trackWidth * -0.23)],
        from: run[0].distance / total,
        to: run[run.length - 1].distance / total,
      });
    }
    run = [];
  };
  for (let i = 1; i < samples.length - 1; i++) {
    const turn = Math.abs(samples[i + 1].angle - samples[i].angle);
    const travel = samples[i + 1].distance - samples[i].distance;
    if ((turn / travel) * trackWidth > 17) run.push(samples[i]);
    else close();
  }
  close();
  return { kerbs, marks };
}

/**
 * The car's height on the page moves steadily from start to finish, which keeps it on screen.
 * Distances are then smoothed so it accelerates across the page instead of jumping.
 */
function progressTable(samples: Sample[], total: number, scrollRange: number): number[] {
  const first = samples[0].y;
  const last = samples[samples.length - 1].y;
  const raw: number[] = [];
  let i = 0;
  for (let step = 0; step <= TABLE; step++) {
    const target = first + ((last - first) * step) / TABLE;
    while (i < samples.length - 2 && samples[i + 1].y < target) i++;
    const a = samples[i];
    const b = samples[i + 1];
    const t = Math.min(1, Math.max(0, (target - a.y) / (b.y - a.y || 1)));
    raw.push((a.distance + (b.distance - a.distance) * t) / total);
  }

  const reach = Math.round((110 / Math.max(scrollRange, 1)) * TABLE);
  return raw.map((_, step) => {
    const w = Math.min(reach, step, TABLE - step);
    const window = raw.slice(step - w, step + w + 1);
    return window.reduce((sum, value) => sum + value, 0) / window.length;
  });
}

/** Position and heading after a share of the path, from 0 to 1. */
export function pointAt(samples: Sample[], done: number): Point & { angle: number } {
  const target = done * samples[samples.length - 1].distance;
  let low = 0;
  let high = samples.length - 1;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (samples[middle].distance <= target) low = middle;
    else high = middle;
  }
  const [a, b] = [samples[low], samples[high]];
  const t = (target - a.distance) / (b.distance - a.distance || 1);
  const mix = (from: number, to: number) => from + (to - from) * t;
  return { x: mix(a.x, b.x), y: mix(a.y, b.y), angle: mix(a.angle, b.angle) };
}

/** Reads the table at a scroll position between 0 and 1. */
export function progressAt(table: number[], scroll: number): number {
  const position = Math.min(1, Math.max(0, scroll)) * (table.length - 1);
  const i = Math.min(Math.floor(position), table.length - 2);
  return table[i] + (table[i + 1] - table[i]) * (position - i);
}
