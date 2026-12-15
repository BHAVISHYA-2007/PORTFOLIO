import { useRef, useState, type PointerEvent } from "react";
import { Move, RotateCcw } from "lucide-react";
const names = ["DHT11", "LDR", "Soil probe", "ESP32", "Fan", "Lamp", "Pump"];
const gold = "#ffce68",
  ink = "#191922",
  silver = "#d9dedf";
export function Hardware({ part }: { part: number }) {
  return (
    <svg
      className={"part part" + part}
      viewBox="0 0 96 100"
      aria-hidden
      stroke={ink}
      strokeWidth="2"
      strokeLinejoin="round"
    >
      {part === 0 && (
        <>
          {[27, 41, 55, 69].map((x) => (
            <path
              key={x}
              d={"M" + x + " 68v26"}
              stroke={silver}
              strokeWidth="5"
            />
          ))}
          <rect x="17" y="6" width="62" height="72" rx="5" fill="#1493d6" />
          <rect x="17" y="6" width="62" height="65" rx="5" fill="#57ceff" />
          {Array.from({ length: 24 }, (_, i) => (
            <rect
              key={i}
              x={23 + (i % 4) * 13}
              y={13 + Math.floor(i / 4) * 9}
              width="10"
              height="5"
              fill="#105b94"
              rx="1"
              stroke="none"
            />
          ))}
        </>
      )}
      {part === 1 && (
        <>
          <path d="M32 52v42m32-42v42" stroke={silver} strokeWidth="5" />
          <circle cx="48" cy="38" r="34" fill="#b95b31" />
          <circle cx="48" cy="34" r="32" fill="#ffdfa3" />
          <path
            d="M24 21h36q7 0 7 5t-7 5H35q-7 0-7 5t7 5h25q7 0 7 5t-7 5H25"
            fill="none"
            stroke="#ae4426"
            strokeWidth="5"
          />
          <circle cx="24" cy="21" r="4" fill={silver} />
          <circle cx="25" cy="51" r="4" fill={silver} />
        </>
      )}
      {part === 2 && (
        <>
          <path d="M40 18V3m16 15V3" stroke={gold} strokeWidth="5" />
          <path
            d="M22 15h52v22H22zM24 37h18v44l-9 16-9-16zm30 0h18v44l-9 16-9-16z"
            fill="#15916e"
          />
          {[33, 63].map((x) => (
            <g key={x}>
              <path d={"M" + x + " 40v44"} stroke={gold} strokeWidth="11" />
              {[47, 54, 61, 68, 75].map((y) => (
                <path
                  key={y}
                  d={"M" + (x - 5) + " " + y + "h10"}
                  stroke="#985e19"
                />
              ))}
            </g>
          ))}
          <rect x="34" y="12" width="28" height="17" fill={ink} />
          <path d="M39 15v9m17-9v9" stroke={silver} />
        </>
      )}
      {part === 3 && (
        <>
          <rect
            x="16"
            y="3"
            width="64"
            height="90"
            rx="4"
            fill="#20252c"
            stroke="#909395"
          />
          {Array.from({ length: 14 }, (_, i) => (
            <path
              key={i}
              d={"M12 " + (10 + i * 5.9) + "h12m48 0h12"}
              stroke={gold}
              strokeWidth="3"
            />
          ))}
          <path d="M31 18V8h5v8h6V8h6v8h6V8h9v10" stroke={gold} fill="none" />
          <rect x="28" y="21" width="40" height="40" fill={silver} rx="2" />
          <path d="M35 34h25m-25 5h19m-19 5h25m-25 5h16" stroke="#797d83" />
          <rect x="39" y="79" width="19" height="18" fill={silver} />
          <rect x="41" y="64" width="14" height="11" fill="black" />
          <circle cx="64" cy="70" r="4" fill="var(--signal)" />
        </>
      )}
      {part === 4 && (
        <>
          <rect x="5" y="7" width="86" height="86" fill="#4c5260" rx="8" />
          <circle cx="48" cy="50" r="38" fill={ink} />
          {[12, 84].map((x) =>
            [14, 86].map((y) => (
              <circle key={x + "-" + y} cx={x} cy={y} r="3" fill={silver} />
            )),
          )}
          <g className="rotor">
            {Array.from({ length: 6 }, (_, i) => (
              <path
                key={i}
                d="M48 50Q20 32 41 16Q61 12 55 29Z"
                transform={"rotate(" + i * 60 + " 48 50)"}
                fill="var(--signal)"
              />
            ))}
          </g>
          <circle cx="48" cy="50" r="10" fill={silver} />
        </>
      )}
      {part === 5 && (
        <>
          <path
            d="M33 70C33 55 17 55 17 33C17 -6 79 -6 79 33C79 54 63 56 63 70Z"
            fill="var(--signal)"
          />
          <path d="M43 70L37 35l12 9 10-9-6 35" fill="none" strokeWidth="3" />
          <rect x="34" y="69" width="28" height="22" rx="5" fill={silver} />
          <path d="M32 75h32m-32 7h32m-24 12h16" />
        </>
      )}
      {part === 6 && (
        <>
          <path d="M40 40V11h35v14H56v15" fill={silver} />
          <rect x="26" y="34" width="48" height="55" rx="10" fill="#5dcdf5" />
          <circle cx="50" cy="60" r="17" fill={ink} />
          <path d="M50 48q-18 22 0 22t0-22" fill="var(--signal)" />
          <path d="M22 90h56" strokeWidth="6" stroke={silver} />
          <path
            className="water"
            d="M79 18q10 0 10 17v30"
            stroke="#73c8ff"
            strokeWidth="4"
            fill="none"
            strokeDasharray="6 5"
          />
        </>
      )}
    </svg>
  );
}
type Point = [number, number];
const base: Point[] = [
  [16, 54],
  [50, 35],
  [84, 58],
];
export function Circuit({
  sensor,
  out,
  moving,
  install,
}: {
  sensor: number;
  out: number;
  moving: number | null;
  install: (part: number) => void;
}) {
  const [positions, place] = useState(base);
  const board = useRef<HTMLDivElement>(null),
    drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const parts = [sensor, 3, out + 4];
  function update(i: number, x: number, y: number) {
    const el = board.current!,
      w = el.clientWidth,
      h = el.clientHeight,
      size = el.querySelector("button")!;
    const mx = (50 * size.offsetWidth) / w + 1,
      my = (50 * size.offsetHeight) / h + 1;
    const point: Point = [
      Math.max(mx, Math.min(100 - mx, x)),
      Math.max(my, Math.min(100 - my, y)),
    ];
    if (
      positions.some(
        ([a, b], j) =>
          j !== i &&
          (Math.abs(a - point[0]) * w) / 100 < size.offsetWidth * 0.83 &&
          (Math.abs(b - point[1]) * h) / 100 < size.offsetHeight * 0.84,
      )
    )
      return;
    place(positions.map((old, j) => (i === j ? point : old)));
  }
  function start(e: PointerEvent<HTMLButtonElement>, i: number) {
    if (drag.current || e.button !== 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    drag.current = {
      id: e.pointerId,
      x: e.clientX - rect.left - rect.width / 2,
      y: e.clientY - rect.top - rect.height / 2,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.focus({ preventScroll: true });
  }
  function move(e: PointerEvent<HTMLButtonElement>, i: number) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const r = board.current!.getBoundingClientRect();
    update(
      i,
      ((e.clientX - r.left - d.x) * 100) / r.width,
      ((e.clientY - r.top - d.y) * 100) / r.height,
    );
  }
  return (
    <>
      <div
        className={moving === null ? "circuit" : "circuit receiving"}
        ref={board}
        onDragOver={(e) => {
          if (moving !== null) {
            e.preventDefault();
            e.dataTransfer.dropEffect = "copy";
          }
        }}
        onDrop={(e) => {
          if (moving === null) return;
          e.preventDefault();
          const r = e.currentTarget.getBoundingClientRect();
          install(moving);
          update(
            moving < 3 ? 0 : 2,
            (100 * (e.clientX - r.left)) / r.width,
            (100 * (e.clientY - r.top)) / r.height,
          );
        }}
      >
        {moving !== null && (
          <small className="dropMessage">Drop to connect {names[moving]}</small>
        )}
        <svg
          className="traces"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden
        >
          {positions.slice(0, 2).map(([x, y], i) => {
            const [a, b] = positions[i + 1],
              middle = (a + x) / 2;
            return (
              <path
                key={i}
                d={
                  "M" +
                  x +
                  " " +
                  y +
                  " C" +
                  middle +
                  " " +
                  y +
                  " " +
                  middle +
                  " " +
                  b +
                  " " +
                  a +
                  " " +
                  b
                }
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </svg>
        {parts.map((part, i) => (
          <button
            key={i}
            type="button"
            style={{ left: positions[i][0] + "%", top: positions[i][1] + "%" }}
            onPointerDown={(e) => start(e, i)}
            onPointerMove={(e) => move(e, i)}
            onLostPointerCapture={() => (drag.current = null)}
            onKeyDown={(e) => {
              const k = [
                "ArrowLeft",
                "ArrowRight",
                "ArrowUp",
                "ArrowDown",
              ].indexOf(e.key);
              if (k >= 0) {
                e.preventDefault();
                update(
                  i,
                  positions[i][0] + [-3, 3, 0, 0][k],
                  positions[i][1] + [0, 0, -4, 4][k],
                );
              }
            }}
            aria-label={"Move " + names[part] + " with arrow keys or drag"}
          >
            <Hardware part={part} />
            <span>{names[part]}</span>
          </button>
        ))}
      </div>
      <div className="wirehint">
        <span>
          <Move size={14} /> Drag parts or use arrow keys
        </span>
        <button onClick={() => place(base)} aria-label="Reset circuit layout">
          <RotateCcw size={15} /> Arrange
        </button>
      </div>
    </>
  );
}
