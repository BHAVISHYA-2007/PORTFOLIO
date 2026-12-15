import { useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { projects, type Project } from "./profile";
import { Heading, scrollProject } from "./motion";
import { Illustration } from "./Illustration";
const number = (n: number) => String(n + 1).padStart(2, "0");
function Artwork({
  p,
  i,
  second = false,
}: {
  p: Project;
  i: number;
  second?: boolean;
}) {
  const src = second ? p.alternate : p.image,
    caption = second ? p.secondLabel : p.preview;
  return (
    <div className={"artwork tone" + (i % 6)}>
      <div className="window">
        <div className="bar">
          <i />
          <i />
          <i />
          <small>{caption || "Concept illustration"}</small>
        </div>
        <div className={"surface " + (!src ? "illustrated" : "")}>
          {src ? (
            <>
              <img
                key={src}
                src={src}
                alt={p.title + " — " + caption}
                loading="lazy"
              />
              <canvas
                aria-hidden
                width={64}
                height={40}
                className="pixelLayer"
              />
            </>
          ) : (
            <Illustration i={p.art!} />
          )}
        </div>
      </div>
    </div>
  );
}
function Links({ p }: { p: Project }) {
  return (
    <>
      {p.live && (
        <a href={p.live} target="_blank" rel="noreferrer">
          Live demo ↗
        </a>
      )}
      {p.repo && (
        <a href={p.repo} target="_blank" rel="noreferrer">
          GitHub ↗
        </a>
      )}
    </>
  );
}
function Copy({ p, i, open }: { p: Project; i: number; open?: () => void }) {
  return (
    <div className="copy">
      <small>
        {number(i)}　{p.category}
      </small>
      <h3 id={open ? undefined : "title"}>{p.title}</h3>
      {!open && p.problem && <strong>{p.problem}</strong>}
      <p>{p.summary}</p>
      {!open && p.features && (
        <ul>
          {p.features.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      )}
      <div className="flex gap-1 flex-wrap">
        {p.tags.map((t) => (
          <span className="tag" key={t}>
            {t}
          </span>
        ))}
      </div>
      <div className="links">
        {open && (
          <button onClick={open} aria-label={"View " + p.title}>
            View project <ArrowUpRight size={17} />
          </button>
        )}
        <Links p={p} />
      </div>
    </div>
  );
}
export function Projects() {
  const dialog = useRef<HTMLDialogElement>(null),
    section = useRef<HTMLElement>(null),
    track = useRef<HTMLDivElement>(null),
    pinned = useRef(false);
  const [active, setActive] = useState(0),
    [selected, select] = useState(0),
    [second, toggle] = useState(false);
  const p = projects[selected],
    last = projects.length - 1;
  useLayoutEffect(() => {
    const el = section.current!,
      row = track.current!,
      stage = el.querySelector<HTMLElement>(".stage")!;
    const query = matchMedia(
      "(min-width:1050px) and (min-height:760px) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    );
    const cards = Array.from(row.querySelectorAll<HTMLElement>(".project"));
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let destination = -1,
      slide = 0;
    function sync() {
      const max = row.scrollWidth - row.clientWidth;
      if (pinned.current) {
        const top = parseFloat(getComputedStyle(stage).top);
        const progress =
          last *
          Math.min(
            1,
            Math.max(
              0,
              (top - el.getBoundingClientRect().top) /
                (el.offsetHeight - stage.offsetHeight),
            ),
          );
        // Keep wheel progress continuous, but always land on a complete card.
        const target = Math.round(progress);
        if (target !== destination) {
          const jump = destination < 0 || Math.abs(destination - target) > 1;
          destination = target;
          cancelAnimationFrame(slide);
          const from = row.scrollLeft,
            to = Math.round((max * target) / last),
            start = performance.now();
          const tween = (now: number) => {
            const t = Math.max(0, Math.min(1, (now - start) / 360));
            row.scrollLeft = from + (to - from) * (1 - (1 - t) ** 3);
            if (t < 1) slide = requestAnimationFrame(tween);
          };
          if (jump) row.scrollLeft = to;
          else slide = requestAnimationFrame(tween);
        }
      }
      render();
    }
    function render() {
      const max = row.scrollWidth - row.clientWidth;
      if (max > 0) {
        const pos = (row.scrollLeft / max) * last;
        setActive(Math.round(pos));

        cards.forEach((card, i) => {
          const offset =
            Math.abs(i - pos) < 0.002 ? 0 : Math.max(-1, Math.min(1, i - pos));
          const amount = reduced.matches ? 0 : Math.abs(offset);
          const step = Math.round(amount * 32);
          if (
            card.dataset.step === String(step) &&
            card.dataset.side === String(Math.sign(offset))
          )
            return;
          card.dataset.step = String(step);
          card.dataset.side = String(Math.sign(offset));
          card.style.transform =
            amount && pinned.current
              ? "perspective(1200px) translateZ(" +
                -240 * amount +
                "px) rotateY(" +
                -12 * offset +
                "deg)"
              : "none";
          const canvas = card.querySelector("canvas");
          const img = card.querySelector("img");
          if (!canvas || !img || !img.naturalWidth) return;
          const ctx = canvas.getContext("2d")!;
          ctx.clearRect(0, 0, 64, 40);
          if (!step) return;
          const ratio = Math.min(64 / img.naturalWidth, 40 / img.naturalHeight);
          const w = img.naturalWidth * ratio,
            h = img.naturalHeight * ratio;
          ctx.drawImage(img, (64 - w) / 2, (40 - h) / 2, w, h);
          for (let j = 0; j < 2560; j++) {
            if ((j * 137 + (j % 13) * 19) % 97 > step * 3)
              ctx.clearRect(j % 64, Math.floor(j / 64), 1, 1);
          }
        });
        el.style.setProperty(
          "--played",
          String((1 + (row.scrollLeft / max) * last) / projects.length),
        );
      }
    }
    function measure() {
      cancelAnimationFrame(slide);
      destination = -1;
      cards.forEach((card) => delete card.dataset.step);
      pinned.current = query.matches;
      el.classList.toggle("pinned", pinned.current);
      sync();
    }
    const resize = new ResizeObserver(measure);
    resize.observe(stage);
    measure();
    query.addEventListener("change", measure);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", sync, { passive: true });
    const horizontal = render;
    row.addEventListener("scroll", horizontal);
    return () => {
      cancelAnimationFrame(slide);
      resize.disconnect();
      query.removeEventListener("change", measure);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", sync);
      row.removeEventListener("scroll", horizontal);
    };
  }, [last]);
  function go(i: number) {
    const n = Math.min(last, Math.max(0, i)),
      el = section.current!,
      row = track.current!,
      stage = row.parentElement!,
      behavior = matchMedia("(prefers-reduced-motion:reduce)").matches
        ? "instant"
        : "smooth";
    if (pinned.current)
      scrollProject(
        scrollY +
          el.getBoundingClientRect().top -
          parseFloat(getComputedStyle(stage).top) +
          ((el.offsetHeight - stage.offsetHeight) * n) / last,
      );
    else {
      const r = row.getBoundingClientRect();
      const header = document
        .querySelector("header")!
        .getBoundingClientRect().bottom;
      if (r.top < header || r.bottom > innerHeight) {
        const top =
          scrollY +
          r.top -
          Math.max(header, (innerHeight + header - r.height) / 2);
        if (behavior === "instant") window.scrollTo({ top, behavior });
        else scrollProject(top);
      }
      row.scrollTo({
        left: Math.round(((row.scrollWidth - row.clientWidth) * n) / last),
        behavior,
      });
    }
  }
  return (
    <section id="projects" ref={section}>
      <div
        className="stage"
        role="region"
        aria-label="Project showcase"
        onKeyDown={(e) => {
          if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
            e.preventDefault();
            go(active + (e.key === "ArrowLeft" ? -1 : 1));
          }
        }}
      >
        <div className="caption">
          <div>
            <Heading
              label="03 | Featured projects"
              title="Less talk. More building."
            />
          </div>
          <div className="arrows">
            <small aria-live="polite">
              {number(active)} of {number(last)}
            </small>
            <button
              aria-label="Previous project"
              disabled={active === 0}
              onClick={() => go(active - 1)}
            >
              <ArrowLeft />
            </button>
            <button
              aria-label="Next project"
              disabled={active === last}
              onClick={() => go(active + 1)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
        <div
          ref={track}
          className="rail"
          tabIndex={0}
          aria-label="Browse projects with arrow keys or swipe"
        >
          {projects.map((x, i) => (
            <article
              key={x.title}
              className="project"
              onFocus={() => {
                if (i !== active) go(i);
              }}
            >
              <Artwork p={x} i={i} />
              <Copy
                i={i}
                p={x}
                open={() => {
                  select(i);
                  toggle(false);
                  dialog.current!.showModal();
                  dialog.current!.scrollTop = 0;
                }}
              />
            </article>
          ))}
        </div>
        <div className="chapters">
          {projects.map((x, i) => (
            <button
              key={x.title}
              onClick={() => go(i)}
              aria-current={active === i ? "true" : undefined}
              aria-label={"Go to " + x.title}
            >
              {number(i)}{" "}
              <span>
                {
                  [
                    "Delhi Sudarshan",
                    "Kolam",
                    "Smart Home",
                    "Q-fficient",
                    "Suvidha",
                    "Tatva",
                    "MediaBox",
                    "Analytics",
                  ][i]
                }
              </span>
            </button>
          ))}
        </div>
      </div>
      <dialog
        className="details"
        data-lenis-prevent
        ref={dialog}
        aria-labelledby="title"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div>
          <button
            className="close"
            aria-label="Close project"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
          <Artwork p={p} i={selected} second={second} />
          {p.alternate && (
            <button className="swap" onClick={() => toggle(!second)}>
              Show {second ? p.preview : p.secondLabel} ↔
            </button>
          )}
          <Copy p={p} i={selected} />
        </div>
      </dialog>
    </section>
  );
}
