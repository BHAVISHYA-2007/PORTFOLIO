import { useEffect, useRef, type ReactNode } from "react";
import { Move, RotateCcw } from "lucide-react";
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));
export function Sticker({
  name,
  styleName,
  children,
}: {
  name: string;
  styleName: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = ref.current!,
      box = el.closest<HTMLElement>("#home")!;
    const controller = new AbortController(),
      opts = { signal: controller.signal };
    let x = 0,
      y = 0,
      vx = 0,
      vy = 0,
      rotation = 0,
      spin = 0,
      raf = 0,
      last = 0,
      id = -1,
      px = 0,
      py = 0,
      distance = 0;
    let left = 0,
      right = 0,
      top = 0,
      bottom = 0;
    function measure() {
      const b = box.getBoundingClientRect(),
        r = el.getBoundingClientRect();
      left = b.left - r.left + x + 6;
      right = b.right - r.right + x - 6;
      top = b.top - r.top + y + 6;
      bottom = b.bottom - r.bottom + y - 8;
    }
    function draw() {
      el.style.transform =
        "translate3d(" + x + "px," + y + "px,0) rotate(" + rotation + "deg)";
    }
    function move(dx: number, dy: number) {
      x += dx;
      y += dy;
      if (x < left || x > right) {
        vx *= -0.58;
        spin *= -0.48;
      }
      if (y < top || y > bottom) {
        vy *= -0.58;
        spin *= -0.48;
      }
      x = clamp(x, left, right);
      y = clamp(y, top, bottom);
    }
    function step(now: number) {
      const dt = Math.min(32, now - last);
      last = now;
      move(vx * dt, vy * dt);
      const friction = Math.exp(-dt / 290);
      vx *= friction;
      vy *= friction;
      rotation += spin * dt;
      spin *= Math.exp(-dt / 195);
      draw();
      if (Math.hypot(vx, vy) > 0.015 || Math.abs(spin) > 0.002)
        raf = requestAnimationFrame(step);
      else el.classList.remove("flying");
    }
    function release() {
      if (reduce.matches) {
        rotation = 0;
        draw();
        return;
      }
      last = performance.now();
      el.classList.add("flying");
      raf = requestAnimationFrame(step);
    }
    function reset() {
      cancelAnimationFrame(raf);
      id = -1;
      el.classList.remove("grabbed", "flying");
      const from = el.style.transform;
      x = y = vx = vy = spin = rotation = 0;
      draw();
      if (from && !reduce.matches)
        el.animate([{ transform: from }, { transform: el.style.transform }], {
          duration: 420,
          easing: "cubic-bezier(.25,.95,.35,1.15)",
        });
    }
    el.addEventListener(
      "pointerdown",
      (e) => {
        if (e.button !== 0 || id !== -1) return;
        e.preventDefault();
        e.stopPropagation();
        cancelAnimationFrame(raf);
        el.getAnimations().forEach((a) => a.cancel());
        id = e.pointerId;
        el.setPointerCapture(id);
        el.classList.add("grabbed");
        measure();
        px = e.clientX;
        py = e.clientY;
        last = performance.now();
        vx = vy = distance = 0;
      },
      opts,
    );
    el.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerId !== id) return;
        e.stopPropagation();
        const now = performance.now(),
          dt = Math.max(now - last, 8),
          dx = e.clientX - px,
          dy = e.clientY - py;
        distance += Math.hypot(dx, dy);
        px = e.clientX;
        py = e.clientY;
        last = now;
        vx = clamp(0.35 * vx + (0.65 * dx) / dt, -2, 2);
        vy = clamp(0.35 * vy + (0.65 * dy) / dt, -2, 2);
        if (!reduce.matches) rotation = clamp(vx * 9, -18, 18);
        move(dx, dy);
        draw();
      },
      opts,
    );
    function end(e: PointerEvent) {
      if (id !== e.pointerId) return;
      id = -1;
      el.classList.remove("grabbed");
      if (performance.now() - last > 85 || e.type !== "pointerup") vx = vy = 0;
      spin = clamp(vx * 0.07, -0.12, 0.12);
      if (distance < 4 && e.type === "pointerup") spin = 1.85;
      release();
    }
    for (const key of [
      "pointerup",
      "pointercancel",
      "lostpointercapture",
    ] as const)
      el.addEventListener(key, end, opts);
    el.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape" || e.key === "Home") {
          e.preventDefault();
          reset();
          return;
        }
        const dir = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].indexOf(
          e.key,
        );
        if (dir < 0) return;
        e.preventDefault();
        cancelAnimationFrame(raf);
        measure();
        move([-18, 18, 0, 0][dir], [0, 0, -18, 18][dir]);
        draw();
      },
      opts,
    );
    el.addEventListener(
      "click",
      (e) => {
        if (e.detail === 0) reset();
      },
      opts,
    );
    el.addEventListener("dblclick", reset, opts);
    window.addEventListener("resetStickers", reset, opts);
    let width = innerWidth;
    window.addEventListener(
      "resize",
      () => {
        if (innerWidth !== width) {
          width = innerWidth;
          reset();
        }
      },
      opts,
    );
    return () => {
      controller.abort();
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <button
      type="button"
      className={"sticker " + styleName}
      ref={ref}
      aria-label={
        name + " sticker. Drag or use arrow keys. Press Enter to reset."
      }
      title="Drag & throw · Double-click to reset"
    >
      {children}
    </button>
  );
}
export function StickerHint() {
  return (
    <div className="stickerHint">
      <Move size={14} /> Throw the stickers{" "}
      <button
        title="Reset stickers"
        aria-label="Reset stickers"
        onClick={() => window.dispatchEvent(new Event("resetStickers"))}
      >
        <RotateCcw size={16} />
      </button>
    </div>
  );
}
