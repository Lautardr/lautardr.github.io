/**
 * Times the visitor's trip down the page, like a lap. Nothing leaves the browser.
 * The clock starts when they leave the top, and stops at the bottom. Hidden tabs don't count.
 */
export type Lap = {
  /** Milliseconds spent in each finished sector. */
  splits: number[];
  total?: number;
  /** Fastest lap on this device, in milliseconds. */
  best?: number;
  /** Beat an earlier lap. */
  record: boolean;
  /** Scroll speed along the page, from 0 (slowest) to 1. Filled at the finish. */
  speeds: number[];
};

const POINTS = 72;
/** Faster than this is somebody using the menu, so it never counts as a best lap. */
export const SHORTCUT = 8000;
const KEY = "best-lap";

const empty: Lap = { splits: [], record: false, speeds: [] };
let lap = empty;
/** First arrival at each part of the page, as [part, time]. */
let trace: [number, number][] = [];
let state: "parked" | "grid" | "driving" = "parked";
let away = 0;
let hiddenAt = 0;
const listeners = new Set<() => void>();

const publish = (next: Lap) => {
  lap = next;
  listeners.forEach((listener) => listener());
};

/** Time at which a part of the page was first reached. */
function arrival(part: number): number {
  const next = trace.findIndex(([p]) => p >= part);
  if (next < 1) return trace[0][1];
  const [[p0, t0], [p1, t1]] = [trace[next - 1], trace[next]];
  return t0 + ((t1 - t0) * (part - p0)) / (p1 - p0);
}

function speedTrace(): number[] {
  const end = trace[trace.length - 1][0];
  const marks = Array.from({ length: POINTS + 1 }, (_, i) => arrival((end * i) / POINTS));
  // Reading is hundreds of times slower than flicking past, so compare on a log scale.
  const speeds = marks.slice(1).map((time, i) => -Math.log(Math.max(1, time - marks[i])));
  const low = Math.min(...speeds);
  const high = Math.max(...speeds);
  return speeds.map((speed) => (speed - low) / (high - low || 1));
}

function readBest(): number | undefined {
  try {
    return Number(localStorage.getItem(KEY)) || undefined;
  } catch {
    return undefined;
  }
}

function finish() {
  const total = trace[trace.length - 1][1] - trace[0][1];
  const previous = readBest();
  const counts = total >= SHORTCUT;
  const faster = counts && (!previous || total < previous);
  if (faster) {
    try {
      localStorage.setItem(KEY, String(Math.round(total)));
    } catch {
      // Private browsing: the lap still shows, it just isn't remembered.
    }
  }
  const splits = [...lap.splits, total - lap.splits.reduce((sum, split) => sum + split, 0)];
  state = "parked";
  publish({ splits, total, best: faster ? total : previous, record: faster && previous !== undefined, speeds: speedTrace() });
}

/** Call on every scroll with the position (0 to 1) and where each sector after the first begins. */
export function driveLap(part: number, gates: number[]) {
  const now = performance.now() - away;
  if (part <= 0.001) {
    // Back on the grid. The last result stays up until the next lap starts.
    state = "grid";
    trace = [[0, now]];
    return;
  }
  if (state === "parked") return;
  if (state === "grid") {
    state = "driving";
    trace = [[0, now]];
    if (lap !== empty) publish(empty);
  }
  // Scrolling back up is fine: the clock simply keeps running.
  const last = trace[trace.length - 1];
  if (part <= last[0]) return;
  trace.push([part, Math.max(now, last[1])]);

  const passed = gates.filter((gate) => part >= gate);
  if (passed.length > lap.splits.length) {
    const times = [trace[0][1], ...passed.map(arrival)];
    publish({ ...lap, splits: times.slice(1).map((time, i) => time - times[i]) });
  }
  if (part >= 0.995) finish();
}

export function watchLap(listener: () => void) {
  listeners.add(listener);
  const visibility = () => {
    if (document.hidden) hiddenAt = performance.now();
    else if (hiddenAt) {
      away += performance.now() - hiddenAt;
      hiddenAt = 0;
    }
  };
  document.addEventListener("visibilitychange", visibility);
  return () => {
    listeners.delete(listener);
    document.removeEventListener("visibilitychange", visibility);
  };
}

export const currentLap = () => lap;
export const emptyLap = () => empty;

/** 83456 becomes "1:23.456". */
export function lapTime(ms: number, decimals = 3): string {
  const unit = 10 ** decimals;
  const ticks = Math.round((ms / 1000) * unit);
  const minutes = Math.floor(ticks / (60 * unit));
  const seconds = (ticks / unit - minutes * 60).toFixed(decimals);
  return `${minutes}:${seconds.padStart(decimals + 3, "0")}`;
}
