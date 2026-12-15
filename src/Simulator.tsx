import { Circuit, Hardware } from "./Hardware";
import { useState, useEffect, useRef } from "react";
import { Play, Pause, Download, RotateCcw } from "lucide-react";
const devices = [
  ["Temperature", "°C", 50, 28],
  ["Ambient light", "%", 100, 40],
  ["Soil moisture", "%", 100, 30],
] as const;
const actuators = ["Fan", "Lamp", "Pump"];
export function Simulator() {
  const [sensor, select] = useState(0),
    [out, connect] = useState(0),
    [above, direction] = useState(true),
    [limit, adjust] = useState(28),
    [value, set] = useState(34),
    [auto, run] = useState(
      !matchMedia("(prefers-reduced-motion: reduce)").matches,
    ),
    [history, record] = useState<number[]>([]);
  const [layout, resetBoard] = useState(0);
  const [name, rename] = useState("Cooling station");
  const [label, unit, max] = devices[sensor],
    active = above ? value > limit : value < limit;
  const ref = useRef<HTMLDivElement>(null);
  const [moving, carry] = useState<number | null>(null);
  function choose(i: number) {
    if (i >= 4) {
      connect(i - 4);
      return;
    }
    select(i);
    set(devices[i][3]);
    adjust(devices[i][3]);
    record([]);
  }
  function draggable(i: number) {
    return {
      draggable: true,
      onDragStart: (e: React.DragEvent<HTMLButtonElement>) => {
        carry(i);
        e.dataTransfer.effectAllowed = "copy";
        e.dataTransfer.setData("text/plain", String(i));
      },
      onDragEnd: () => carry(null),
    };
  }
  function preset(i: number) {
    select(i);
    connect(i);
    direction(i === 0);
    adjust(devices[i][3]);
    set(i === 0 ? 34 : 18);
    record([]);
    rename(["Cooling station", "Night light", "Plant care"][i]);
  }
  useEffect(() => {
    if (!auto) return;
    let tick = 0,
      timer: number | undefined;
    const observer = new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting)
        timer = window.setInterval(() => {
          tick++;
          set(
            Math.round(
              max *
                (0.5 + 0.36 * Math.sin(tick / 8) + 0.06 * Math.sin(tick / 2)),
            ),
          );
        }, 240);
    });
    observer.observe(ref.current!);
    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  }, [auto, max, sensor]);
  useEffect(() => record((h) => [...h.slice(-59), value]), [value, sensor]);
  const script =
    "// " +
    name +
    " • browser simulation\nfunction update(reading) {\n  // " +
    label +
    " (" +
    unit +
    ")\n  return { " +
    actuators[out].toLowerCase() +
    ": reading " +
    (above ? ">" : "<") +
    " " +
    limit +
    " };\n}\nconsole.log(update(" +
    value +
    "));";
  return (
    <div className="sim reveal" ref={ref}>
      <div className="presets starters">
        {["Cooling station", "Night light", "Plant care"].map((n, i) => (
          <button
            key={n}
            aria-pressed={
              sensor === i &&
              out === i &&
              above === (i === 0) &&
              limit === devices[i][3]
            }
            onClick={() => preset(i)}
          >
            <Hardware part={i + 4} />
            {n}
          </button>
        ))}
        <button
          onClick={() => {
            preset(0);
            resetBoard((v) => v + 1);
            run(false);
          }}
        >
          <RotateCcw size={16} /> Reset
        </button>
      </div>
      <div className="workspace">
        <div className="controls">
          <label>
            Project name
            <input
              value={name}
              maxLength={32}
              onChange={(e) =>
                rename(e.target.value.replace(/[\u2028\u2029]/g, ""))
              }
            />
          </label>
          <fieldset>
            <legend>
              01. Sensor <span>Tap or drag</span>
            </legend>
            <div className="choices">
              {devices.map(([n], i) => (
                <button
                  key={n}
                  {...draggable(i)}
                  aria-pressed={sensor === i}
                  onClick={() => choose(i)}
                >
                  <Hardware part={i} />
                  {["Temperature", "Light", "Moisture"][i]}
                </button>
              ))}
            </div>
          </fieldset>
          <label>
            02. Switch on{" "}
            <select
              value={above ? "above" : "below"}
              onChange={(e) => direction(e.target.value === "above")}
            >
              <option value="above">Above threshold</option>
              <option value="below">Below threshold</option>
            </select>
          </label>
          <label>
            Threshold · {limit}
            {unit}
            <input
              type="range"
              min={0}
              max={max}
              value={limit}
              onChange={(e) => adjust(+e.target.value)}
            />
          </label>
          <fieldset>
            <legend>03. Output</legend>
            <div className="choices">
              {actuators.map((n, i) => (
                <button
                  key={n}
                  {...draggable(i + 4)}
                  aria-pressed={out === i}
                  onClick={() => connect(i)}
                >
                  <Hardware part={i + 4} />
                  {n}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
        <div className={"monitor " + (active ? "on" : "")}>
          <div className="presets">
            <small>
              {label}　{value}
              {unit}
            </small>
            <button aria-pressed={auto} onClick={() => run(!auto)}>
              {auto ? <Pause size={16} /> : <Play size={16} />}
              {auto ? "Pause" : "Run"}
            </button>
          </div>
          <Circuit
            moving={moving}
            install={choose}
            sensor={sensor}
            out={out}
            key={layout}
          />
          <div className="traceTitle">
            <small>Simulated signal</small>
            <output>
              {actuators[out]} · {active ? "ON" : "OFF"}
            </output>
          </div>
          <svg
            viewBox="0 0 600 110"
            preserveAspectRatio="none"
            aria-label="Sensor trace and threshold"
            role="img"
          >
            <path
              d={"M0 " + (105 - (limit / max) * 100) + "h600"}
              stroke="#ff795f"
              strokeDasharray="7 5"
            />
            <polyline
              points={history
                .map((v, i) =>
                  [
                    600 - (history.length - 1 - i) * 10,
                    105 - (v / max) * 100,
                  ].join(","),
                )
                .join(" ")}
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
            />
          </svg>
          <label>
            Drag to test manually
            <input
              type="range"
              min={0}
              max={max}
              value={value}
              onChange={(e) => {
                run(false);
                set(+e.target.value);
              }}
            />
          </label>
          <details>
            <summary>View generated JavaScript</summary>
            <pre>{script}</pre>
          </details>
          <a
            href={
              "data:text/javascript;charset=utf-8," + encodeURIComponent(script)
            }
            download="automation.js"
          >
            <Download size={17} /> Download JS logic
          </a>
        </div>
      </div>
    </div>
  );
}
