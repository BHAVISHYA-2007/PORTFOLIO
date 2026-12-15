import { useEffect, useRef, useState } from "react";
import { geoOrthographic, geoPath, geoGraticule10 } from "d3-geo";
import { feature } from "topojson-client";
import world from "world-atlas/land-110m.json";
import type { Topology, GeometryCollection } from "topojson-specification";
import { Pause, Play, LocateFixed } from "lucide-react";
import { profile } from "./profile";
const land = feature(
  world as unknown as Topology,
  world.objects.land as unknown as GeometryCollection,
);
const grid = geoGraticule10();
const places = [
  { title: "Delhi · Home", x: 77.21, y: 28.61, detail: profile.bio[0] },
  {
    title: "Ideate It Up",
    x: 77.232,
    y: 28.665,
    detail: "IGDTUW, Delhi · " + profile.awards[1].text,
  },
  {
    title: "Hack4Delhi",
    x: 77.226,
    y: 28.641,
    detail: "Civic Centre, New Delhi · " + profile.awards[3].text,
  },
  {
    title: "VisionX",
    x: 77.315,
    y: 28.367,
    detail: "Faridabad · " + profile.awards[2].text,
  },
];
export function Atlas() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [active, set] = useState(0),
    [spin, play] = useState(
      !matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  const view = useRef({ lon: 77, lat: 24, scale: 218, target: 218, focus: -1 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  function locate(i: number) {
    play(false);
    set(i);
    Object.assign(view.current, { focus: i, target: 52000 });
  }
  useEffect(() => {
    const el = canvas.current!,
      ctx = el.getContext("2d")!,
      projection = geoOrthographic().translate([240, 240]),
      path = geoPath(projection, ctx);
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    const v = view.current;
    let id = 0,
      last = 0,
      previous = "";
    function paint(now: number) {
      id = requestAnimationFrame(paint);
      if (now - last < 32) return;
      const dt = Math.min(50, now - last);
      last = now;
      if (spin) v.lon += dt * 0.004;
      if (v.focus >= 0) {
        const to = places[v.focus];
        const k = matchMedia("(prefers-reduced-motion: reduce)").matches
          ? 1
          : 0.17;
        v.lon += (((((to.x - v.lon) % 360) + 540) % 360) - 180) * k;
        v.lat += (to.y - v.lat) * k;
        v.scale *= Math.pow(v.target / v.scale, k);
      }
      projection.rotate([-v.lon, -v.lat]).scale(v.scale);
      const state = [v.lon, v.lat, v.scale].map((x) => x.toFixed(5)).join(",");
      if (state === previous) return;
      previous = state;
      ctx.clearRect(0, 0, 480, 480);
      ctx.save();
      ctx.beginPath();
      ctx.arc(240, 240, 220, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = "#14122c";
      ctx.fillRect(0, 0, 480, 480);
      if (v.scale < 1800) {
        ctx.beginPath();
        path(land);
        ctx.fillStyle = "#a990ff";
        ctx.fill();
        ctx.beginPath();
        path(grid);
        ctx.strokeStyle = "#ffffff45";
        ctx.lineWidth = 0.65;
        ctx.stroke();
      } else {
        ctx.fillStyle = "#262044";
        ctx.fillRect(0, 0, 480, 480);
        ctx.fillStyle = "#a990ff77";
        for (let x = 0; x < 480; x += 16)
          for (let y = 0; y < 480; y += 16) ctx.fillRect(x, y, 1.6, 1.6);
        ctx.fillStyle = "#c9b8ff";
        ctx.font = "13px DM Mono";
        ctx.fillText("DELHI NCR SITE MAP", 152, 94);
      }
      const shade = ctx.createRadialGradient(170, 156, 36, 235, 230, 238);
      shade.addColorStop(0, "#ffffff13");
      shade.addColorStop(0.74, "#0c071930");
      shade.addColorStop(1, "#080518cd");
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, 480, 480);
      places.forEach((p, i) => {
        if (v.scale < 1800 && i !== active) return;
        const xy = projection([p.x, p.y]);
        if (!xy) return;
        if (
          Math.cos(((p.x - v.lon) * Math.PI) / 180) *
            Math.cos((p.y * Math.PI) / 180) *
            Math.cos((v.lat * Math.PI) / 180) +
            Math.sin((p.y * Math.PI) / 180) *
              Math.sin((v.lat * Math.PI) / 180) <
          0
        )
          return;
        let [x, y] = xy;
        if (v.scale >= 1800) {
          // Regional schematic keeps all four stops visible during a selection.
          x = 220 + (p.x - 77.21) * 900;
          y = 130 + (28.665 - p.y) * 780;
          if (i === active) {
            ctx.beginPath();
            ctx.arc(x, y, 16, 0, Math.PI * 2);
            ctx.strokeStyle = "#c6ff4d";
            ctx.stroke();
          }
        }
        ctx.fillStyle = i === active ? "#c6ff4d" : "#fff";
        ctx.strokeStyle = "#0b0917";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y, i === active ? 8 : 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.font = "bold 14px sans-serif";
        ctx.textAlign =
          v.scale >= 1800 && (i === 0 || i === 3) ? "right" : "left";
        const label = v.scale < 1800 ? "Delhi NCR" : p.title;
        const dx = x + (ctx.textAlign === "right" ? -23 : 23);
        ctx.strokeText(label, dx, y + 4);
        ctx.fillText(label, dx, y + 4);
        ctx.textAlign = "left";
      });
      ctx.restore();
      ctx.strokeStyle = "#c9b8ff";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(240, 240, 220, 0, Math.PI * 2);
      ctx.stroke();
    }
    id = requestAnimationFrame(paint);
    return () => cancelAnimationFrame(id);
  }, [active, spin]);
  function reset() {
    Object.assign(view.current, { lon: 77, lat: 24, scale: 218, focus: -1 });
    play(false);
  }
  return (
    <div className="mapView">
      <div>
        <canvas
          ref={canvas}
          width="960"
          height="960"
          aria-label="Globe centered on India. Drag to rotate or use the location controls."
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, y: e.clientY };
            play(false);
          }}
          onPointerMove={(e) => {
            if (!drag.current) return;
            const v = view.current;
            if (v.scale >= 1800) reset();
            v.focus = -1;
            v.lon -= ((e.clientX - drag.current.x) * 110) / v.scale;
            v.lat = Math.max(
              -80,
              Math.min(
                80,
                v.lat + ((e.clientY - drag.current.y) * 110) / v.scale,
              ),
            );
            drag.current = { x: e.clientX, y: e.clientY };
          }}
          onLostPointerCapture={() => (drag.current = null)}
        />
        <div className="extrasRow">
          <button
            onClick={() => {
              if (!spin) reset();
              play(!spin);
            }}
          >
            {spin ? <Pause /> : <Play />}
            {spin ? "Pause" : "Rotate"}
          </button>
          <button onClick={reset}>
            <LocateFixed />
            World
          </button>
        </div>
      </div>
      <div>
        <small>INDIA | DRAG TO ROTATE</small>
        <div className="placeList">
          {places.map((p, i) => (
            <button
              key={p.title}
              aria-pressed={i === active}
              onClick={() => locate(i)}
            >
              0{i + 1}　{p.title}
            </button>
          ))}
        </div>
        <p aria-live="polite">{places[active].detail}</p>
      </div>
    </div>
  );
}
