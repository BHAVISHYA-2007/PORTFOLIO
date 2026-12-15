import { useEffect, useRef, useState } from "react";
import { Orbit, Camera, Bot, ArrowUpRight, X, Send } from "lucide-react";
import { answer, type Answer } from "./guide";
import { Booth } from "./Booth";
import { Atlas } from "./Atlas";
import "./extras.css";
const tools = ["Ask ME AI", "Event globe", "Pixel booth"];
const icons = [Bot, Orbit, Camera];
export function launch(i: number) {
  window.dispatchEvent(new CustomEvent("bb-tool", { detail: i }));
}
function Chat({ close }: { close: () => void }) {
  const [messages, update] = useState<(Answer & { question: string })[]>([]);
  const [input, write] = useState("");
  const history = useRef<HTMLDivElement>(null);
  function ask(q: string) {
    if (!q.trim()) return;
    update([
      ...messages,
      { question: q, ...answer(q, messages.at(-1)?.project) },
    ]);
    write("");
  }
  useEffect(() => {
    const el = history.current!;
    el.scrollTop =
      el.lastElementChild?.getBoundingClientRect().height! > el.clientHeight
        ? (el.lastElementChild as HTMLElement).offsetTop
        : el.scrollHeight;
  }, [messages]);
  return (
    <div className="bbChat">
      <small>LOCAL AI | PORTFOLIO Q&A</small>
      <div className="transcript" ref={history} role="log">
        <p>
          What would you like to know about Bhavishya? I search his portfolio
          here on your device.
        </p>
        {messages.map((m, i) => (
          <div key={i}>
            <b>{m.question}</b>
            <p>{m.text}</p>
            {m.link && (
              <a href={m.link} onClick={close}>
                {m.label || "View section"} ↗
              </a>
            )}
          </div>
        ))}
      </div>
      <div className="extrasRow">
        {["Featured projects", "Hardware skills", "Experience", "Awards"].map(
          (q) => (
            <button onClick={() => ask(q)} key={q}>
              {q}
            </button>
          ),
        )}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
      >
        <input
          aria-label="Ask a question"
          value={input}
          onChange={(e) => write(e.target.value)}
          maxLength={220}
          placeholder="Ask about Delhi Sudarshan…"
        />
        <button aria-label="Send question">
          <Send />
        </button>
      </form>
    </div>
  );
}
export function Extras() {
  const [tool, open] = useState(-1),
    [egg, secret] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    let taps = 0,
      last = 0,
      keys = "";
    function tap(e: MouseEvent) {
      if (!(e.target as Element).closest(".logo")) return;
      const now = Date.now();
      taps = now - last < 900 ? taps + 1 : 1;
      last = now;
      if (taps === 5) {
        secret("After hours");
        taps = 0;
      }
    }
    function type(e: KeyboardEvent) {
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        document.querySelector("dialog[open]") ||
        (e.target as Element).closest("input,textarea,[contenteditable]")
      )
        return;
      keys = (keys + e.key.toLowerCase()).slice(-5);
      if (keys === "orbit") secret("Star trail");
    }
    const show = (e: Event) => open((e as CustomEvent<number>).detail);
    window.addEventListener("bb-tool", show);
    document.addEventListener("click", tap);
    document.addEventListener("keydown", type);
    return () => {
      window.removeEventListener("bb-tool", show);
      document.removeEventListener("click", tap);
      document.removeEventListener("keydown", type);
    };
  }, []);
  useEffect(() => {
    if (tool >= 0) dialog.current?.showModal();
  }, [tool]);
  useEffect(() => {
    if (!egg) return;
    const el = document.documentElement;
    el.classList.add("bbSecret");
    const sparkle = (e: PointerEvent) => {
      if (
        egg !== "Star trail" ||
        matchMedia("(prefers-reduced-motion: reduce)").matches ||
        document.querySelectorAll(".bbSpark").length > 24
      )
        return;
      const star = document.createElement("span");
      star.className = "bbSpark";
      star.textContent = "✦";
      star.style.left = e.clientX + "px";
      star.style.top = e.clientY + "px";
      document.body.append(star);
      star.animate(
        [
          { transform: "scale(1)" },
          { transform: "translateY(44px) rotate(160deg) scale(0)", opacity: 0 },
        ],
        { duration: 650 },
      ).onfinish = () => star.remove();
    };
    document.addEventListener("pointermove", sparkle);
    return () => {
      el.classList.remove("bbSecret");
      document.removeEventListener("pointermove", sparkle);
    };
  }, [egg]);
  const close = () => dialog.current?.close();
  return (
    <div className="extras" id="explore">
      <div className="extraHead">
        <h3>Explore the lab</h3>
        <small title="Five taps on BB. Or type ORBIT.">
          HIDDEN SIGNALS | BB × 5 + ORBIT
        </small>
      </div>
      <div className="extraTiles">
        {tools.map((name, i) => {
          const Icon = icons[i];
          return (
            <button key={name} onClick={() => open(i)}>
              <Icon size={46} />
              <ArrowUpRight />
              <strong>{name}</strong>
              <span>
                {
                  [
                    "Explore my work",
                    "Trace my journey",
                    "Make a portrait card",
                  ][i]
                }
              </span>
            </button>
          );
        })}
      </div>
      {egg && (
        <button className="secret" onClick={() => secret("")}>
          ✦ {egg} unlocked · Exit <X />
        </button>
      )}
      <dialog
        data-lenis-prevent
        ref={dialog}
        aria-label={tools[tool]}
        onClose={() => open(-1)}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="extraBody">
          <div className="extraHead">
            <h3>{tools[tool]}</h3>
            <button aria-label="Close" onClick={close}>
              <X />
            </button>
          </div>
          {tool === 0 ? (
            <Chat close={close} />
          ) : tool === 1 ? (
            <Atlas />
          ) : tool === 2 ? (
            <Booth />
          ) : null}
        </div>
      </dialog>
    </div>
  );
}
