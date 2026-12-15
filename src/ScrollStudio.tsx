import { useEffect, useRef, useState } from "react";
import {
  Maximize,
  Minus,
  Plus,
  RotateCcw,
  X,
  Map as MapIcon,
} from "lucide-react";
import { profile } from "./profile";
const stops = [
  "Home",
  "About",
  "Skills",
  "Assembly",
  "Projects",
  "Journey",
  "Achievements",
  "Certificates",
  "Lab",
  "Arcade",
  "Contact",
];
const clamp = (x: number) => Math.max(0, Math.min(1, x));
export function Minimap() {
  const [active, select] = useState(0),
    [open, toggle] = useState(false);
  useEffect(() => {
    const sections = stops.map((s) =>
      document.getElementById(s.toLowerCase())!,
    );
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const titles = Array.from(
      document.querySelectorAll<HTMLElement>("main h2"),
    );
    const assembly = document.getElementById("assembly")!;
    const traces = document.querySelectorAll<SVGSVGElement>(".trace");
    let last = scrollY,
      time = performance.now(),
      raf = 0,
      skew = 0,
      dirty = true;
    function frame(now: number) {
      raf = 0;
      if (dirty) {
        dirty = false;
        let index = 0;
        sections.forEach((el, i) => {
          if (el.getBoundingClientRect().top < innerHeight * 0.42) index = i;
        });
        select(index);
        if (reduce.matches) return;
        const velocity =
          (scrollY - last) / Math.min(32, Math.max(12, now - time));
        skew = Math.max(-5, Math.min(5, velocity * 1.8));
        time = now;
        last = scrollY;
        const box = assembly.getBoundingClientRect();
        const progress = clamp(
          (innerHeight * 0.18 - box.top) /
            Math.max(1, box.height - innerHeight * 0.95),
        );
        assembly.querySelector<SVGSVGElement>("svg[role=img]")!.style.translate =
          "0 " + -Math.pow(progress, 3) * 16 + "%";
        assembly.style.setProperty("--build", String(progress));
        assembly
          .querySelectorAll<SVGGElement>("[data-stage]")
          .forEach((el, i) => {
            const p = clamp((progress - i * 0.19) * 2.65);
            el.style.transform =
              "translateY(" +
              -[86, 148, 202, 248][i] * Math.pow(1 - p, 2) +
              "px)";
          });
        traces.forEach((el) =>
          el.style.setProperty(
            "--draw",
            String(
              clamp(
                (innerHeight - el.getBoundingClientRect().top) /
                  (innerHeight * 0.55),
              ),
            ),
          ),
        );
      }
      skew *= 0.85;
      if (Math.abs(skew) < 0.04) skew = 0;
      titles.forEach((t) => {
        t.style.setProperty("--lean", skew + "deg");
      });
      if (skew) raf = requestAnimationFrame(frame);
    }
    const sync = () => {
      dirty = true;
      if (!raf) raf = requestAnimationFrame(frame);
    };
    sync();
    window.addEventListener("scroll", sync);
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <aside
      className={"miniMap " + (open ? "unfold" : "")}
      aria-label="Page map"
      onKeyDown={(e) => {
        if (e.key === "Escape") toggle(false);
      }}
    >
      <button
        aria-expanded={open}
        title={stops[active]}
        aria-label="Page map"
        onClick={() => toggle(!open)}
      >
        {open ? (
          <X />
        ) : (
          <>
            <MapIcon />
            <span>{String(active + 1).padStart(2, "0")}</span>
          </>
        )}
      </button>
      <div>
        {stops.map((s, i) => (
          <a
            key={s}
            aria-label={s}
            href={"#" + s.toLowerCase()}
            aria-current={active === i ? "location" : undefined}
            onClick={() => toggle(false)}
          >
            <span>{s}</span>
            <i />
          </a>
        ))}
      </div>
    </aside>
  );
}
export function Trace() {
  return (
    <svg
      className="trace"
      viewBox="0 0 1000 68"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        pathLength={1}
        d="M8 10H342L390 58H603L650 11H991M8 20H325L350 45H370M990 21H672L644 49H628"
      />
      {[8, 991].map((x) => (
        <circle key={x} cx={x} cy="10" r="5" fill="currentColor" />
      ))}
    </svg>
  );
}
export function Assembly() {
  return (
    <div id="assembly">
      <div className="assemblyStage">
        <Trace />
        <div>
          <small>ESP32 HARDWARE</small>
          <h3>
            From pins
            <br /> to pixels.
          </h3>
          <p>
            Scroll to assemble a pocket display inspired by my ESP32 MediaBox.
          </p>
          <div className="buildMeter">
            <i />
          </div>
          <small>PCB → MCU → TFT → FRAME</small>
        </div>
        <svg
          viewBox="0 0 500 530"
          role="img"
          aria-label="Exploded illustration of a circuit board, ESP32 controller, TFT display and bezel"
          stroke="#080915"
          strokeWidth="3"
          strokeLinejoin="round"
        >
          <g transform="translate(250 398) scale(1 .54) rotate(-32)">
            <rect
              x="-161"
              y="-109"
              width="322"
              height="218"
              rx="16"
              fill="#0b0c1d"
              stroke="#938add"
              strokeDasharray="7 7"
            />
          </g>
          {[0, 1, 2, 3].map((i) => (
            <g key={i} data-stage={i}>
              <g
                transform={
                  "translate(250 " +
                  (388 - i * 16) +
                  ") scale(1 .54) rotate(-32)"
                }
              >
                {!i && (
                  <>
                    <rect
                      x="-160"
                      y="-108"
                      width="320"
                      height="216"
                      rx="14"
                      fill="#163b39"
                    />
                    <rect
                      x="-160"
                      y="-119"
                      width="320"
                      height="216"
                      rx="14"
                      fill="#267067"
                    />
                    {Array.from({ length: 15 }, (_, j) => (
                      <g
                        key={j}
                        transform={"translate(" + (-140 + j * 20) + " 0)"}
                      >
                        <path
                          d="M0 -100V-62L14 -48V62L0 76V84"
                          stroke="#9ffa94"
                          fill="none"
                          strokeWidth="2"
                        />
                        {[-102, 82].map((y) => (
                          <circle key={y} cy={y} r="6" fill="#ffcf60" />
                        ))}
                      </g>
                    ))}
                  </>
                )}
                {i === 1 && (
                  <>
                    <rect
                      x="-125"
                      y="-81"
                      width="250"
                      height="155"
                      fill="#181626"
                    />
                    <rect
                      x="-102"
                      y="-64"
                      width="114"
                      height="110"
                      fill="#bfbccd"
                    />
                    <text x="-93" y="0" fontSize="25" stroke="none">
                      ESP32
                    </text>
                    <path
                      stroke="#deb85a"
                      strokeWidth="6"
                      d="M35 -23h12v44h13v-44h13v44h13v-44h16"
                      fill="none"
                    />
                    <rect x="-165" y="-28" width="41" height="52" fill="#ccc" />
                  </>
                )}
                {i === 2 && (
                  <>
                    <rect
                      x="-140"
                      y="-94"
                      width="280"
                      height="174"
                      fill="#5141d9"
                    />
                    <rect
                      x="-118"
                      y="-80"
                      width="236"
                      height="144"
                      fill="#131527"
                    />
                    {Array.from({ length: 21 }, (_, j) => {
                      const h =
                        10 +
                        Math.abs(Math.sin(j * 0.61) * Math.cos(j * 0.22)) * 85;
                      return (
                        <rect
                          key={j}
                          x={j * 10 - 103}
                          y={-h / 2 - 6}
                          width="7"
                          height={h}
                          fill={j % 3 ? "#c6ff4d" : "#bc9dff"}
                          stroke="none"
                        />
                      );
                    })}
                  </>
                )}
                {i === 3 && (
                  <>
                    <path
                      fillRule="evenodd"
                      fill="#cab9ff"
                      d="M-151 -105H151V91H-151ZM-114 -75H114V60H-114Z"
                    />
                    {[-134, 134].map((x) =>
                      [-88, 74].map((y) => (
                        <circle
                          key={x + "," + y}
                          cx={x}
                          cy={y}
                          r="6"
                          fill="#faf1e2"
                        />
                      )),
                    )}
                  </>
                )}
              </g>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
const docs = profile.awards.filter((a) => a.image && !a.link);
export function Wall() {
  const wall = useRef<HTMLDivElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const [selected, show] = useState(0),
    [zoom, set] = useState(1);
  const drag = useRef<{ x: number; y: number; dx: number; dy: number } | null>(
    null,
  );
  const top = useRef(3);
  function reset() {
    wall.current?.querySelectorAll<HTMLElement>("article").forEach((el) => {
      el.style.cssText = "";
      delete el.dataset.x;
      delete el.dataset.y;
    });
  }
  useEffect(() => {
    window.addEventListener("resize", reset);
    return () => window.removeEventListener("resize", reset);
  }, []);
  return (
    <div id="certificates">
      <div className="wallTitle">
        <h3>Certificate wall</h3>
        <button onClick={reset}>
          <RotateCcw size={18} />
          Reset
        </button>
      </div>
      <p>Drag by the numbered tabs. Select a photo to inspect it.</p>
      <div className="pinboard" ref={wall}>
        {docs.map((d, i) => (
          <article key={d.title}>
            <button
              className="grip"
              aria-label={"Move " + d.title}
              onPointerDown={(e) => {
                const el = e.currentTarget.parentElement!;
                el.style.zIndex = String(++top.current);
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = {
                  x: e.clientX,
                  y: e.clientY,
                  dx: Number(el.dataset.x || 0),
                  dy: Number(el.dataset.y || 0),
                };
              }}
              onLostPointerCapture={() => (drag.current = null)}
              onPointerMove={(e) => {
                const a = drag.current;
                if (!a || !e.currentTarget.hasPointerCapture(e.pointerId))
                  return;
                const el = e.currentTarget.parentElement!,
                  w = wall.current!;
                const dx = Math.min(
                    w.clientWidth - el.offsetWidth - el.offsetLeft,
                    Math.max(-el.offsetLeft, e.clientX - a.x + a.dx),
                  ),
                  dy = Math.min(
                    w.clientHeight - el.offsetHeight - el.offsetTop,
                    Math.max(-el.offsetTop, e.clientY - a.y + a.dy),
                  );
                el.style.translate = dx + "px " + dy + "px";
                el.dataset.x = String(dx);
                el.dataset.y = String(dy);
              }}
            >
              0{i + 1}　⠿　{d.title.split(" · ")[0]}
            </button>
            <button
              className="inspect"
              aria-label={"Inspect " + d.title}
              onClick={() => {
                show(i);
                set(1);
                dialog.current?.showModal();
              }}
            >
              <img src={d.image} alt={d.alt} loading="lazy" />
              <Maximize />
            </button>
          </article>
        ))}
      </div>
      <dialog
        className="lightbox"
        data-lenis-prevent
        ref={dialog}
        aria-label="Certificate viewer"
      >
        <div className="viewer">
          <div>
            <button
              aria-label="Zoom out"
              onClick={() => set(Math.max(1, zoom - 0.5))}
            >
              <Minus />
            </button>
            {zoom * 100}%
            <button
              aria-label="Zoom in"
              onClick={() => set(Math.min(4, zoom + 0.5))}
            >
              <Plus />
            </button>
            <button
              aria-label="Toggle fullscreen"
              onClick={() => {
                if (document.fullscreenElement) void document.exitFullscreen();
                else
                  void dialog.current
                    ?.querySelector(".viewer")
                    ?.requestFullscreen?.()
                    .catch(() => {});
              }}
            >
              <Maximize />
            </button>
            <button
              aria-label="Close certificate"
              onClick={() => {
                if (document.fullscreenElement) void document.exitFullscreen();
                dialog.current?.close();
              }}
            >
              <X />
            </button>
          </div>
          <figure>
            <img
              style={{ width: zoom * 100 + "%", height: zoom * 100 + "%" }}
              src={docs[selected].image}
              alt={docs[selected].alt}
            />
          </figure>
        </div>
      </dialog>
    </div>
  );
}

