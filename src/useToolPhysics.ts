import { useEffect, useRef } from "react";

type Body = {
  el: HTMLButtonElement;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  r: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
};
const bound = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
export function useToolPhysics() {
  const rack = useRef<HTMLDivElement>(null);
  const reset = useRef<() => void>(() => {});
  useEffect(() => {
    const area = rack.current!,
      motion = matchMedia("(prefers-reduced-motion: reduce)");
    const controller = new AbortController(),
      opts = { signal: controller.signal };
    const buttons = Array.from(
      area.querySelectorAll<HTMLButtonElement>(".toolkey"),
    );
    let bodies: Body[] = [],
      held: Body | undefined,
      pointer = -1,
      dragging = false;
    let startX = 0,
      startY = 0,
      initialX = 0,
      initialY = 0,
      prev = 0,
      frame = 0,
      clock = 0;
    let left = 0,
      top = 0,
      right = 0,
      bottom = 0;
    let blocked: HTMLElement | null = null;
    function prepare() {
      if (bodies.length) return;
      area.classList.add("playing");
      const box = area.getBoundingClientRect();
      const first = area.querySelector(".keys")!.getBoundingClientRect();
      left = first.left - box.left + 3;
      right = box.width - 5;
      top = first.top - box.top + 4;
      bottom = box.height - 29;
      bodies = buttons.map((el) => {
        const face = el.querySelector<HTMLElement>(".solid")!,
          rect = el.getBoundingClientRect();
        const x = rect.left - box.left + rect.width / 2,
          y = rect.top - box.top + face.offsetTop + face.offsetHeight / 2;
        return {
          el,
          x,
          y,
          homeX: x,
          homeY: y,
          r: face.offsetWidth * 0.58,
          vx: 0,
          vy: 0,
          angle: 0,
          spin: 0,
        };
      });
    }
    function paint() {
      for (const b of bodies) {
        const dx = b.x - b.homeX,
          dy = b.y - b.homeY;
        if (
          Math.abs(dx) + Math.abs(dy) < 0.01 &&
          !b.angle &&
          !b.el.style.translate
        )
          continue;
        b.el.style.translate = dx + "px " + dy + "px";
        b.el.style.setProperty("--twist", b.angle + "deg");
        b.el.classList.add("displaced");
      }
    }
    function wall(b: Body) {
      const x = bound(b.x, left + b.r, right - b.r),
        y = bound(b.y, top + b.r, bottom - b.r);
      if (x !== b.x) {
        b.vx *= -0.71;
        b.spin *= -0.6;
      }
      if (y !== b.y) {
        b.vy *= -0.71;
        b.spin *= -0.6;
      }
      b.x = x;
      b.y = y;
    }
    // Resolve overlaps and exchange normal velocity. The grabbed key acts as a moving wall.
    function collide() {
      for (let pass = 0; pass < 3; pass++) {
        for (let i = 0; i < bodies.length; i++) {
          const a = bodies[i];
          for (let j = i + 1; j < bodies.length; j++) {
            const b = bodies[j],
              dx = b.x - a.x,
              dy = b.y - a.y,
              min = a.r + b.r;
            if (dx * dx + dy * dy >= min * min) continue;
            const d = Math.hypot(dx, dy),
              nx = d ? dx / d : 1,
              ny = d ? dy / d : 0;
            const wa = a === held ? 0 : 1,
              wb = b === held ? 0 : 1;
            const push = (min - d + 0.03) / (wa + wb);
            a.x -= nx * push * wa;
            a.y -= ny * push * wa;
            b.x += nx * push * wb;
            b.y += ny * push * wb;
            const speed = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
            if (speed <= 0 || motion.matches) continue;
            const impulse = Math.min(2.5, (1.82 * speed) / (wa + wb));
            a.vx -= impulse * nx * wa;
            a.vy -= impulse * ny * wa;
            b.vx += impulse * nx * wb;
            b.vy += impulse * ny * wb;
            a.spin -= impulse * 0.075 * wa;
            b.spin += impulse * 0.075 * wb;
          }
        }
        bodies.forEach(wall);
      }
    }
    function tick(now: number) {
      frame = 0;
      let dt = bound(now - clock, 1, 36);
      clock = now;
      while (dt > 0) {
        const step = Math.min(8, dt);
        dt -= step;
        for (const b of bodies) {
          if (b === held) continue;
          b.x += b.vx * step;
          b.y += b.vy * step;
          const drag = Math.exp(-step / 370);
          b.vx *= drag;
          b.vy *= drag;
          b.angle += b.spin * step;
          b.spin *= Math.exp(-step / 180);
          b.angle *= Math.exp(-step / 300);
          wall(b);
        }
        collide();
      }
      paint();
      if (
        bodies.some(
          (b) =>
            b !== held &&
            (Math.abs(b.vx) + Math.abs(b.vy) > 0.012 ||
              Math.abs(b.angle) > 0.15),
        )
      )
        frame = requestAnimationFrame(tick);
      else for (const b of bodies) if (b !== held) b.vx = b.vy = b.spin = 0;
    }
    function wake() {
      if (!frame && !motion.matches) {
        clock = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    function move(b: Body, x: number, y: number) {
      const dx = x - b.x,
        dy = y - b.y,
        steps = Math.min(90, Math.max(1, Math.ceil(Math.hypot(dx, dy) / 14)));
      for (let i = 0; i < steps; i++) {
        b.x += dx / steps;
        b.y += dy / steps;
        wall(b);
        collide();
      }
      paint();
      wake();
    }
    function release(e: PointerEvent) {
      if (!held || pointer !== e.pointerId) return;
      const b = held;
      b.el.classList.remove("caught");
      if (dragging) {
        blocked = b.el;
        if (
          e.type !== "pointerup" ||
          performance.now() - prev > 90 ||
          motion.matches
        )
          b.vx = b.vy = 0;
        b.spin = b.vx * 0.065;
      }
      held = undefined;
      pointer = -1;
      dragging = false;
      wake();
    }
    for (const el of buttons) {
      el.addEventListener(
        "pointerdown",
        (e) => {
          if (e.button !== 0 || held) return;
          blocked = null;
          prepare();
          held = bodies.find((b) => b.el === el)!;
          pointer = e.pointerId;
          el.setPointerCapture(pointer);
          startX = e.clientX;
          startY = e.clientY;
          prev = performance.now();
          initialX = held.x;
          initialY = held.y;
          held.vx = held.vy = held.spin = 0;
        },
        opts,
      );
      el.addEventListener(
        "pointermove",
        (e) => {
          if (!held || pointer !== e.pointerId) return;
          const dx = e.clientX - startX,
            dy = e.clientY - startY;
          if (!dragging && Math.hypot(dx, dy) < 5) return;
          dragging = true;
          el.classList.add("caught");
          const now = performance.now(),
            dt = Math.max(8, now - prev);
          prev = now;
          const x = initialX + dx,
            y = initialY + dy;
          held.vx = bound(0.3 * held.vx + (0.7 * (x - held.x)) / dt, -2, 2);
          held.vy = bound(0.3 * held.vy + (0.7 * (y - held.y)) / dt, -2, 2);
          held.angle = motion.matches ? 0 : held.vx * 8;
          move(held, x, y);
        },
        opts,
      );
      for (const type of [
        "pointerup",
        "pointercancel",
        "lostpointercapture",
      ] as const)
        el.addEventListener(type, release, opts);
      el.addEventListener(
        "click",
        (e) => {
          if (blocked === el && e.detail) {
            e.stopPropagation();
            e.preventDefault();
          }
          blocked = null;
        },
        { ...opts, capture: true },
      );
      el.addEventListener(
        "keydown",
        (e) => {
          if (e.key === "Escape") {
            reset.current();
            return;
          }
          const k = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].indexOf(
            e.key,
          );
          if (k < 0 || held) return;
          e.preventDefault();
          prepare();
          const b = bodies.find((b) => b.el === el)!;
          b.vx = [-0.52, 0.52, 0, 0][k];
          b.vy = [0, 0, -0.52, 0.52][k];
          if (motion.matches) {
            move(b, b.x + b.vx * 44, b.y + b.vy * 44);
            b.vx = b.vy = 0;
          } else wake();
        },
        opts,
      );
    }
    function restore(animate = true) {
      cancelAnimationFrame(frame);
      frame = 0;
      if (held?.el.hasPointerCapture(pointer))
        held.el.releasePointerCapture(pointer);
      held = undefined;
      pointer = -1;
      dragging = false;
      blocked = null;
      for (const b of bodies) {
        const from = b.el.style.translate;
        b.el.classList.remove("displaced", "caught");
        b.el.style.removeProperty("translate");
        b.el.style.removeProperty("--twist");
        if (animate && from && !motion.matches)
          b.el.animate([{ translate: from }, { translate: "0px 0px" }], {
            duration: 480,
            easing: "cubic-bezier(.2,.9,.3,1.16)",
          });
      }
      bodies = [];
      area.classList.remove("playing");
    }
    reset.current = restore;
    let width = area.clientWidth;
    const observer = new ResizeObserver(() => {
      if (area.clientWidth !== width) {
        width = area.clientWidth;
        restore(false);
      } else if (bodies.length) {
        const box = area.getBoundingClientRect();
        bottom = box.height - 29;
        for (const b of bodies) {
          const face = b.el.querySelector<HTMLElement>(".solid")!;
          const home =
            b.el.getBoundingClientRect().top -
            box.top +
            face.offsetTop +
            face.offsetHeight / 2 -
            (b.y - b.homeY);
          b.y += home - b.homeY;
          b.homeY = home;
        }
      }
    });
    observer.observe(area);
    return () => {
      restore(false);
      observer.disconnect();
      controller.abort();
    };
  }, []);
  return { rack, reset: () => reset.current() };
}
