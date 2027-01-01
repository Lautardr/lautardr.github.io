"use client";

import { useEffect, useRef, useState } from "react";
import { driveLap } from "@/lib/lap";
import { buildCircuit, pointAt, progressAt, type Circuit, type Rect } from "@/lib/circuit";
import { buildScenery, type Scenery as SceneryData } from "@/lib/scenery";
import { Car } from "./Car";
import { Floodlights, Helicopter, Scenery } from "./Scenery";
import styles from "./Track.module.css";

type Props = { labels: { sector: string; start: string; finish: string } };
type Layout = Circuit & { width: number; height: number; track: number; range: number; view: number; left: number; top: number; gates: number[]; scenery: SceneryData; page: { left: number; top: number; width: number; height: number } };

/** Surrounds a circuit with scenery, in page coordinates and clear of everything there is to read. */
function landscape(circuit: Circuit, lanes: Rect[], track: number, page: Layout["page"]): SceneryData {
  const readable = [...document.querySelectorAll("main :is(h1, h2, h3, h4, p, a, li, figure, [data-lap], [data-clear]), footer")];
  const text = readable.map((element) => {
    const { left, right, top, bottom } = element.getBoundingClientRect();
    return { left: left + window.scrollX, right: right + window.scrollX, top: top + window.scrollY, bottom: bottom + window.scrollY };
  });
  // The header, which would cut things in half.
  text.push({ left: 0, right: page.width, top: 0, bottom: page.top + 6 });
  // Labels painted beside the road.
  for (const { x, y } of [circuit.start, ...circuit.sectors.slice(1), circuit.finish]) {
    text.push({ left: x + page.left - track * 3.2, right: x + page.left + track * 2.8, top: y + page.top - 14, bottom: y + page.top + 22 });
  }
  return buildScenery({
    ...page,
    track,
    text,
    road: circuit.samples.map(({ x, y, angle }) => ({ x: x + page.left, y: y + page.top, angle })),
    bounds: lanes.map((lane, i) => (i ? page.top + (lanes[i - 1].y + lanes[i - 1].height + lane.y) / 2 : 0)),
  });
}

/**
 * Draws the circuit through the empty lanes of the page and lets the car follow it.
 * With a mouse, JavaScript only measures the page and scrolling is a CSS scroll-driven animation.
 * Touch screens, reduced motion and browsers without that feature use a small scroll listener.
 */
export function Track({ labels }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const car = useRef<HTMLDivElement>(null);
  const trail = useRef<SVGPathElement>(null);
  const marks = useRef<SVGGElement>(null);
  const [layout, setLayout] = useState<Layout>();

  useEffect(() => {
    const element = host.current!;
    const measure = () => {
      const origin = element.getBoundingClientRect();
      const lanes = [...document.querySelectorAll("[data-lane]")].map((lane) => {
        const box = lane.getBoundingClientRect();
        return { x: box.x - origin.x, y: box.y - origin.y, width: box.width, height: box.height };
      });
      const track = parseFloat(getComputedStyle(element).getPropertyValue("--track"));
      // Not innerHeight: that changes while a phone's address bar slides away, and the car would jump.
      const view = screen.current!.offsetHeight;
      // Not scrollHeight: the scenery itself would keep a shrinking page tall.
      const page = {
        left: origin.x + window.scrollX,
        top: origin.y + window.scrollY,
        width: document.documentElement.clientWidth,
        height: document.body.offsetHeight,
      };
      const range = Math.max(1, page.height - view);
      const circuit = buildCircuit(lanes, track, range);
      const { sectors, start, finish } = circuit;
      setLayout({
        ...circuit,
        gates: sectors.slice(1).map((sector) => (sector.y - start.y) / (finish.y - start.y)),
        width: origin.width,
        height: origin.height,
        left: page.left,
        top: page.top,
        track,
        range,
        view,
        page,
        scenery: landscape(circuit, lanes, track, page),
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    observer.observe(screen.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!layout) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    // Phone browsers differ in how well they draw scroll-driven animations, so touch screens use the listener.
    const scripted = matchMedia("(pointer: coarse)").matches || !CSS.supports("animation-timeline: scroll()");
    let frame = 0;
    const body = car.current!;
    const length = layout.samples[layout.samples.length - 1].distance;

    /* How hard the visitor is scrolling, in screens per second. */
    let last = { scroll: window.scrollY, time: performance.now() };
    let pace = 0;
    let coasting = 0;
    const pedals = () => {
      const now = { scroll: window.scrollY, time: performance.now() };
      const speed = (Math.abs(now.scroll - last.scroll) / layout.view / Math.max(8, now.time - last.time)) * 1000;
      last = now;
      pace = Math.max(speed, pace * 0.93);
      body.toggleAttribute("data-flatout", speed > 2.5);
      body.toggleAttribute("data-braking", pace > 0.8 && speed < pace * 0.45);
      clearTimeout(coasting);
      // No more scroll events: the car comes to a stop.
      coasting = window.setTimeout(() => {
        body.removeAttribute("data-flatout");
        body.toggleAttribute("data-braking", pace > 0.8);
        pace = 0;
        coasting = window.setTimeout(() => body.removeAttribute("data-braking"), 350);
      }, 90);
    };
    /** Front wheels point to where the road goes next, and rubber stays behind in the corners. */
    const corner = (done: number) => {
      const turn = pointAt(layout.samples, Math.min(1, done + (layout.track * 0.7) / length)).angle - pointAt(layout.samples, done).angle;
      body.style.setProperty("--steer", `${Math.max(-26, Math.min(26, turn * 1.1)).toFixed(1)}deg`);
      layout.marks.forEach(({ from, to }, i) => {
        const left = 1 - Math.min(1, Math.max(0, (done - from) / (to - from)));
        const group = marks.current!.children[i] as SVGGElement;
        if (group.style.strokeDashoffset !== String(left)) group.style.strokeDashoffset = String(left);
      });
    };

    const update = () => {
      frame = 0;
      driveLap(window.scrollY / layout.range, layout.gates);
      if (!calm.matches) pedals();
      const useScript = scripted || calm.matches;
      if (!useScript) {
        corner(progressAt(layout.progress, window.scrollY / layout.range));
        host.current!.removeAttribute("data-scripted");
        car.current!.style.transform = "";
        trail.current!.style.strokeDashoffset = "";
        return;
      }
      host.current!.dataset.scripted = calm.matches ? "hop" : "follow";
      const { range, view } = layout;
      let scroll = window.scrollY;
      if (calm.matches && scroll < range - 1) {
        // No continuous motion: the car hops just ahead of the reader, so it stays in view.
        const hop = view * 0.15;
        scroll = Math.min(range, Math.ceil(scroll / hop) * hop);
      }
      const done = progressAt(layout.progress, scroll / range);
      corner(done);
      const { x, y, angle } = pointAt(layout.samples, done);
      // Phones scroll the page before this runs. A following car is therefore fixed to the screen,
      // otherwise every frame would drag it along with the page and then put it back.
      const [dx, dy] = calm.matches ? [0, 0] : [layout.left, layout.top - window.scrollY];
      car.current!.style.transform = `translate3d(${x + dx}px, ${y + dy}px, 0) translate(-50%, -50%) rotate(${angle}deg)`;
      trail.current!.style.strokeDashoffset = `${1 - done}`;
    };
    const request = () => void (frame ||= requestAnimationFrame(update));
    update();
    addEventListener("scroll", request, { passive: true });
    calm.addEventListener("change", request);
    return () => {
      removeEventListener("scroll", request);
      calm.removeEventListener("change", request);
      cancelAnimationFrame(frame);
      clearTimeout(coasting);
    };
  }, [layout]);

  const drive = layout && `linear(${layout.progress.map((p) => p.toFixed(4)).join(",")})`;

  // The painted road runs a little past both ends, so the car is never half off it.
  const road =
    layout &&
    `M${layout.start.x} ${layout.start.y - layout.track * 0.85}L${layout.path.slice(1)}V${layout.finish.y + layout.track * 0.85}`;

  return (
    <div
      ref={host}
      className={styles.host}
      data-ready={layout ? "" : undefined}
      style={{ "--drive": drive } as React.CSSProperties}
      aria-hidden="true"
    >
      <div ref={screen} className={styles.screen} />
      {layout && (
        <>
          <Scenery scenery={layout.scenery} kerbs={layout.kerbs} page={layout.page} />
          <svg className={styles.ground} width={layout.width} height={layout.height}>
            {layout.kerbs.map((kerb, i) => (
              <g key={i}>
                <path className={styles.kerb} d={kerb} />
                <path className={styles.kerbStripes} d={kerb} />
              </g>
            ))}
            <path className={styles.edge} d={road} />
            <path className={styles.asphalt} d={road} />
            {layout.sectors.slice(1).map((sector, i) => (
              <g key={i} data-board={i + 2} className={styles.board} transform={`translate(${sector.x} ${sector.y})`}>
                <path className={styles.sectorLine} d={`M${-layout.track / 2} 0H${layout.track / 2}`} />
                <text
                  x={layout.track * 1.1 * sector.labelSide}
                  dy="0.35em"
                  textAnchor={sector.labelSide === 1 ? "start" : "end"}
                >
                  {`${labels.sector} ${i + 2}`}
                </text>
              </g>
            ))}
            <Grid {...layout.start} track={layout.track} label={labels.start} />
            <Finish {...layout.finish} track={layout.track} label={labels.finish} />
          </svg>
          {layout.scenery.helicopter && <Helicopter {...layout.scenery.helicopter} page={layout.page} />}
          <Floodlights scenery={layout.scenery} track={layout.track} page={layout.page} />
          <svg className={`${styles.ground} ${styles.line}`} width={layout.width} height={layout.height}>
            <g ref={marks}>
              {layout.marks.map((mark) => (
                <g key={mark.from} className={styles.marks} data-mark="">
                  {mark.paths.map((d) => (
                    <path key={d} d={d} pathLength={1} />
                  ))}
                </g>
              ))}
            </g>
            <path ref={trail} className={styles.trail} data-road="" d={layout.path} pathLength={1} />
          </svg>
          <div ref={car} className={styles.car} data-car="" style={{ "--route": `path("${layout.path}")` } as React.CSSProperties}>
            <Car />
          </div>
        </>
      )}
    </div>
  );
}

type MarkProps = { x: number; y: number; track: number; label: string };

/** Start line with five lights that come on one by one, then go out together. */
function Grid({ x, y, track, label }: MarkProps) {
  const gap = track * 0.3;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className={styles.sectorLine} d={`M${-track / 2} ${track * 0.9}H${track / 2}`} />
      <g className={styles.lights} transform={`translate(0 ${-track * 1.15})`}>
        <rect x={-gap * 2.75} y={-gap * 0.7} width={gap * 5.5} height={gap * 1.4} rx={gap * 0.35} />
        {[-2, -1, 0, 1, 2].map((i) => (
          <circle key={i} cx={i * gap} r={gap * 0.34} style={{ animationDelay: `${0.5 + (i + 2) * 0.35}s` }} />
        ))}
      </g>
      <text className={styles.hint} x={-track * 0.85} dy="0.35em" textAnchor="end">
        {label}
      </text>
    </g>
  );
}

/** Chequered line across the end of the track. */
function Finish({ x, y, track, label }: MarkProps) {
  const size = track / 8;
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: 24 }, (_, i) => (
        <rect
          key={i}
          x={(i % 8) * size - track / 2}
          y={Math.floor(i / 8) * size}
          width={size}
          height={size}
          fill={(i + Math.floor(i / 8)) % 2 ? "#12263a" : "#ffffff"}
        />
      ))}
      <text className={styles.hint} x={-track * 0.85} dy="0.7em" textAnchor="end">
        {label}
      </text>
    </g>
  );
}
