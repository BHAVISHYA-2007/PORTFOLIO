import { useEffect } from "react";
import { animate, stagger } from "animejs";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
export function AnimatedText({ text }: { text: string }) {
  return (
    <span className="line" aria-label={text}>
      {[...text].map((c, i) => (
        <span key={i} aria-hidden className="letter">
          {c === " " ? "\u00a0" : c}
        </span>
      ))}
    </span>
  );
}
export { Preloader } from "./Opening";
let scroller: Lenis | null = null;
export function scrollProject(top: number) {
  if (scroller)
    scroller.scrollTo(top, { duration: 0.8, easing: (t) => 1 - (1 - t) ** 4 });
  else window.scrollTo({ top, behavior: "smooth" });
}
export function useMotion() {
  useEffect(() => {
    if (reduce.matches) return;
    const desktop = matchMedia("(pointer:fine) and (min-width:900px)").matches;
    const lenis = desktop
      ? new Lenis({ autoRaf: true, anchors: true, lerp: 0.095 })
      : null;
    scroller = lenis;
    const animations = new Set<ReturnType<typeof animate>>();
    function run(
      target: string | Element | NodeListOf<Element>,
      props: Parameters<typeof animate>[1],
    ) {
      const a = animate(target, {
        ...props,
        onComplete: () => animations.delete(a),
      });
      animations.add(a);
    }
    const enter = () => {
      run(".letter", {
        y: ["110%", "0%"],
        delay: stagger(27, { start: 40 }),
        duration: 600,
        ease: "outExpo",
      });
      run(".art", {
        opacity: [0, 1],
        scale: [0.82, 1],
        rotate: [-6, 0],
        duration: 800,
        delay: 110,
        ease: "outExpo",
      });
      run(".intro>*:not(h1)", {
        opacity: [0, 1],
        y: [18, 0],
        delay: stagger(70, { start: 180 }),
        duration: 480,
      });
    };
    if (document.querySelector(".opening"))
      window.addEventListener("enterPortfolio", enter, { once: true });
    else enter();
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          observer.unobserve(e.target);
          const words = e.target.querySelectorAll(".word");
          const nodes = e.target.querySelectorAll(
            ".toolkey,.journeyLogo,.honors figure",
          );
          if (nodes.length)
            run(nodes, {
              opacity: [0, 1],
              scale: [0.8, 1],
              y: [20, 0],
              delay: stagger(58),
              duration: 600,
              ease: "outExpo",
            });
          run(words.length ? words : e.target, {
            opacity: [0, 1],
            y: [26, 0],
            duration: 570,
            delay: words.length ? stagger(38) : 0,
            ease: "outExpo",
          });
        }),
      { rootMargin: "0px 0px -4%" },
    );
    document
      .querySelectorAll(".reveal,h2")
      .forEach((el) => observer.observe(el));
    const controller = new AbortController(),
      opts = { signal: controller.signal };
    const timeline = document.querySelector<HTMLElement>(".timeline")!,
      art = document.querySelector<HTMLElement>(".art")!;
    const strip = document.querySelector(".marquee")!,
      tracks = strip.getAnimations({ subtree: true });
    let lastY = scrollY,
      reset = 0;
    controller.signal.addEventListener("abort", () => clearTimeout(reset));
    function frame() {
      if (
        strip.getBoundingClientRect().top < innerHeight &&
        strip.getBoundingClientRect().bottom > 0
      ) {
        tracks.forEach(
          (t) =>
            (t.playbackRate =
              1 + Math.min(Math.abs(scrollY - lastY) * 0.024, 0.6)),
        );
        clearTimeout(reset);
        reset = window.setTimeout(
          () => tracks.forEach((t) => (t.playbackRate = 1)),
          130,
        );
      }
      lastY = scrollY;
      const r = timeline.getBoundingClientRect();
      timeline.style.setProperty(
        "--progress",
        String(
          Math.max(0, Math.min(1, (innerHeight * 0.68 - r.top) / r.height)),
        ),
      );
      if (desktop)
        art.style.translate = "0 " + Math.min(scrollY * 0.075, 75) + "px";
    }
    window.addEventListener("scroll", frame, opts);
    frame();
    if (desktop) {
      document.querySelectorAll<HTMLElement>("nav a").forEach((el) => {
        const original = el.innerText;

        let handle = 0;
        const restore = () => {
          clearInterval(handle);
          el.innerText = original;
        };
        el.setAttribute("aria-label", original);
        el.addEventListener(
          "pointerenter",
          () => {
            let index = 0;
            handle = window.setInterval(() => {
              el.innerText =
                original.slice(0, index) + "#" + original.slice(index + 1);
              if (++index >= original.length) restore();
            }, 38);
          },
          opts,
        );
        el.addEventListener("pointerleave", restore, opts);
        controller.signal.addEventListener("abort", restore);
      });
      const cursor = document.querySelector<HTMLElement>(".cursor")!;
      window.addEventListener(
        "pointermove",
        (e) => {
          cursor.style.transform =
            "translate(" + e.clientX + "px," + e.clientY + "px)";
          const target = e.target as Element;
          const mode = target.closest(".sticker,.grip,.toolkey,.part")
            ? "DRAG"
            : target.closest("#arcade,.try[href='#arcade']")
              ? "PLAY"
              : target.closest(".inspect,.project,.honors figure")
                ? "VIEW"
                : target.closest(".extraTiles,.miniMap,.art,.assemblyStage")
                  ? "EXPLORE"
                  : "";
          cursor.textContent = mode;
          cursor.style.opacity = target.closest("dialog,input,textarea")
            ? "0"
            : mode
              ? "1"
              : target.closest("a,button")
                ? "0"
                : "1";
        },
        opts,
      );
      document
        .querySelectorAll<HTMLElement>(".art,.tilt,.btn")
        .forEach((el) => {
          el.addEventListener(
            "pointermove",
            (e) => {
              const r = el.getBoundingClientRect(),
                x = (e.clientX - r.left) / r.width - 0.5,
                y = (e.clientY - r.top) / r.height - 0.5;
              el.style.setProperty(
                "--move",
                el.matches(".btn")
                  ? "translate(" + x * 8 + "px," + y * 8 + "px)"
                  : "perspective(800px) rotateY(" +
                      x * 10 +
                      "deg) rotateX(" +
                      -y * 9 +
                      "deg)",
              );
            },
            opts,
          );
          el.addEventListener(
            "pointerleave",
            () => el.style.removeProperty("--move"),
            opts,
          );
        });
    }
    return () => {
      window.removeEventListener("enterPortfolio", enter);
      controller.abort();
      scroller = null;
      lenis?.destroy();
      observer.disconnect();
      animations.forEach((a) => a.cancel());
    };
  }, []);
}
export function Heading({ label, title }: { label: string; title: string }) {
  return (
    <>
      <div className="label">{label}</div>
      <h2>
        {title.split(" ").map((w, i) => (
          <span className="word" key={i}>
            {w}{" "}
          </span>
        ))}
      </h2>
    </>
  );
}
