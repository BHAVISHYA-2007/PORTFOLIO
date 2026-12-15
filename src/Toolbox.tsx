import { useToolPhysics } from "./useToolPhysics";
import { useState, type PointerEvent } from "react";
import {
  Cable,
  BrainCircuit,
  CodeXml,
  Radio,
  CircuitBoard,
  Network,
  RotateCcw,
  Minus,
} from "lucide-react";
import { profile } from "./profile";
import { Heading } from "./motion";
import "./toolbox.css";
const logos = import.meta.glob<string>("./logos/*.svg", {
  eager: true,
  query: "?inline",
  import: "default",
});
const tools: Record<string, [string | typeof Cable, string]> = {
  React: ["react", "Build interactive interfaces from reusable components."],
  TypeScript: ["typescript", "Check data types before the application runs."],
  JavaScript: [
    "javascript",
    "Connect clicks, live sensor readings and animation on the web.",
  ],
  HTML: ["html5", "Give each page a meaningful, accessible structure."],
  CSS: [
    "css3",
    "Shape layouts and create effects like the 3D keys in this toolbox.",
  ],
  "Tailwind CSS": [
    "tailwindcss",
    "Compose responsive styles from utility classes.",
  ],
  Vite: [
    "vitejs",
    "Preview changes instantly during development and bundle the finished site.",
  ],
  "Node.js": [
    "nodejs",
    "Run JavaScript on a server to handle requests and device data.",
  ],
  "Express.js": [
    "express",
    "Route HTTP requests to the right server functions.",
  ],
  "REST APIs": [
    Network,
    "Exchange data between devices, dashboards and web services over HTTP.",
  ],
  MongoDB: ["mongodb", "Store application records in flexible documents."],
  "Gemini API": [
    "gemini",
    "Connect a model to an app for tasks like summarizing text or interpreting images.",
  ],
  "Google AI Studio": [
    "studio",
    "Try prompts and compare model responses before integrating them into an app.",
  ],
  "Generative AI": [
    BrainCircuit,
    "Explore how models generate text, images, music and code.",
  ],
  "AI-assisted development": [
    CodeXml,
    "Use model suggestions to explore code, then test the results.",
  ],
  ESP32: [
    "espressif",
    "Connect sensors and actuators to a network with a wireless microcontroller.",
  ],
  Arduino: [
    "arduino",
    "Prototype circuits and program boards with small sketches.",
  ],
  "Sensors and actuators": [
    Cable,
    "Read physical changes and turn signals into actions like switching on a fan.",
  ],
  "Embedded C/C++": [
    "cplusplus",
    "Write firmware that controls pins, displays and peripherals.",
  ],
  "Electronics prototyping": [
    CircuitBoard,
    "Test circuit ideas on a breadboard before committing to a design.",
  ],
  "IoT communication": [
    Radio,
    "Move readings and commands between connected devices.",
  ],
  Git: ["git", "Track changes and try ideas on separate branches."],
  GitHub: [
    "github",
    "Share repositories, review changes and collaborate on projects.",
  ],
  Vercel: ["vercel", "Deploy web apps and preview changes on a live URL."],
  Figma: ["figma", "Explore layouts and prototype interactions before coding."],
  Canva: ["canva", "Create graphics for presentations and campus events."],
  Python: [
    "python",
    "Automate tasks, process data and experiment with hardware interfaces.",
  ],
};
function tilt(e: PointerEvent<HTMLButtonElement>) {
  if (e.pointerType === "touch") return;
  const el = e.currentTarget,
    r = el.getBoundingClientRect();
  el.style.setProperty(
    "--rx",
    (0.5 - (e.clientY - r.top) / r.height) * 38 + "deg",
  );
  el.style.setProperty(
    "--ry",
    ((e.clientX - r.left) / r.width - 0.5) * 42 + "deg",
  );
}
function Shelf({
  title,
  names,
  i,
}: {
  title: string;
  names: string[];
  i: number;
}) {
  const [selected, set] = useState("");
  return (
    <div className={"shelf reveal tone" + i}>
      <div className="tray">
        <h3>
          <small>0{i + 1}</small>
          {title}
        </h3>
        <div
          className="keys"
          style={{
            gridTemplateColumns: "repeat(" + names.length + ",minmax(0,1fr))",
          }}
        >
          {names.map((name, j) => {
            const [mark] = tools[name] ?? [CodeXml, ""];
            const Mark = typeof mark === "string" ? null : mark;
            return (
              <button
                key={name}
                className="toolkey"
                data-tool={name}
                aria-label={name}
                title={
                  name + " · Drag or use arrow keys. Press Escape to reset."
                }
                aria-pressed={selected === name}
                onPointerMove={tilt}
                onClick={() => set(selected === name ? "" : name)}
                aria-controls={"detail" + i}
              >
                <span className="solid" aria-hidden>
                  <span
                    className="face"
                    style={{ animationDelay: -(i + j) * 0.64 + "s" }}
                  >
                    {Mark ? (
                      <Mark size="66%" />
                    ) : (
                      <img
                        draggable={false}
                        alt=""
                        src={logos["./logos/" + mark + ".svg"]}
                      />
                    )}
                  </span>
                  <i />
                  <b />
                </span>
                <span className="keyname">{name}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div
        id={"detail" + i}
        aria-live="polite"
        className={"explanation " + (selected ? "expanded" : "")}
      >
        <div>
          {selected && (
            <p>
              <strong>{selected}</strong> {tools[selected]?.[1]}{" "}
              <button aria-label="Close tool details" onClick={() => set("")}>
                <Minus />
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
export function Skills() {
  const { rack, reset } = useToolPhysics();
  return (
    <section id="skills">
      <Heading
        label="02 | Digital toolbox"
        title="Tools I use to turn ideas into reality."
      />
      <div className="hint">
        <span>Drag & throw · Tap to explore</span>
        <button type="button" onClick={reset}>
          <RotateCcw size={16} /> Reset logos
        </button>
      </div>
      <div className="rack" ref={rack}>
        {Object.entries(profile.skills).map(([title, v], i) => (
          <Shelf key={title} title={title} names={v.split(", ")} i={i} />
        ))}
      </div>
    </section>
  );
}
