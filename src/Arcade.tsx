import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  RotateCcw,
} from "lucide-react";
import "@fontsource/press-start-2p/latin-400.css";
const directions = ["ArrowLeft", "ArrowUp", "ArrowDown", "ArrowRight"];
import { actionState, actionStep, renderAction } from "./Action";
import { Puzzles } from "./Puzzles";
import {
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Play,
  Pause,
} from "lucide-react";
import "./cabinet.css";
const games = [
  "Snake",
  "Star Catch",
  "Brick Breaker",
  "Circuit Connect",
  "Pixel Runner",
  "Memory Match",
  "Typing Speed Challenge",
  "Debug the Code",
];
const instructions = [
  "Collect apples. Steer with arrows or the pad. Avoid walls and your tail.",
  "Catch stars with the left and right arrows. Three misses end the run.",
  "Clear all 30 bugs. Drag the paddle, use the arrows or tap the pad.",
  "Rotate tiles to power every node from the large lime terminal. Fewer turns score more.",
  "Jump over red barriers and collect cyan chips. Tap the screen or press ↑ to jump.",
  "Flip two cards at a time. Find eight matching tech logos in as few tries as possible.",
  "Type each line exactly. Every completed character scores a point. You have 60 seconds.",
  "Choose the JavaScript fix. Wrong guesses reduce the points for that puzzle.",
];
function initial() {
  return {
    action: actionState(),
    tail: [189, 188, 187, 186],
    dir: 1,
    next: 1,
    food: 195,
    score: 0,
    ship: 10,
    lives: 3,
    star: 10,
    tick: 0,
  };
}
type Phase = "Ready" | "Playing" | "Paused" | "Game over" | "You win";
export function Arcade() {
  const canvas = useRef<HTMLCanvasElement>(null),
    data = useRef(initial()),
    area = useRef<HTMLDivElement>(null);
  const [game, pick] = useState(0),
    [phase, status] = useState<Phase>("Ready"),
    [score, points] = useState(0),
    [best, record] = useState(0),
    [lives, life] = useState(3);
  const [session, restart] = useState(0),
    [sound, mute] = useState(false),
    [full, expand] = useState(false);
  const audio = useRef<AudioContext | null>(null),
    enabled = useRef(false);
  function beep(hz = 640) {
    if (!enabled.current || !audio.current) return;
    const ctx = audio.current,
      o = ctx.createOscillator(),
      g = ctx.createGain();
    o.type = "square";
    o.frequency.value = hz;
    g.gain.value = 0.035;
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.105);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.11);
  }
  function toggleSound() {
    if (!audio.current) audio.current = new AudioContext();
    void audio.current.resume();
    enabled.current = !sound;
    mute(!sound);
    beep();
  }
  async function fullscreen() {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }
    if (full) {
      expand(false);
      return;
    }
    try {
      await area.current!.requestFullscreen();
    } catch {
      expand(true);
    }
  }
  useEffect(() => {
    const change = () => expand(document.fullscreenElement === area.current);
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") expand(false);
    };
    document.addEventListener("fullscreenchange", change);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("fullscreenchange", change);
      document.removeEventListener("keydown", escape);
      void audio.current?.close();
    };
  }, []);
  const puzzle = game === 3 || game >= 5;
  const running = phase === "Playing";
  function reset(n: number, start = false) {
    pick(n);
    restart((x) => x + 1);
    data.current = initial();
    status(start ? "Playing" : "Ready");
    life(3);
    points(0);
  }
  function play() {
    beep(420);
    if (running) status("Paused");
    else if (phase === "Paused") status("Playing");
    else reset(game, true);
    area.current?.focus({ preventScroll: true });
  }
  function turn(i: number) {
    const s = data.current;
    if (!running) return;
    if (game === 2) {
      s.action.paddle = Math.max(
        22,
        Math.min(178, s.action.paddle + (i === 0 ? -12 : i === 3 ? 12 : 0)),
      );
      return;
    }
    if (game === 4) {
      if (s.action.height === 0 && i === 1) {
        s.action.jump = 4.8;
        beep(350);
      }
      return;
    }
    if (puzzle) return;
    if (game === 1) {
      s.ship = Math.max(
        1,
        Math.min(18, s.ship + (i === 0 ? -1 : i === 3 ? 1 : 0)),
      );
    } else {
      const d = [-1, -20, 20, 1][i];
      if (s.dir !== -d) s.next = d;
    }
  }
  useEffect(() => {
    try {
      record(Number(localStorage.getItem("bb-game-" + game)) || 0);
    } catch {
      record(0);
    }
  }, [game]);
  useEffect(() => {
    if (score > best) {
      record(score);
      beep(880);
      try {
        localStorage.setItem("bb-game-" + game, String(score));
      } catch {}
    }
  }, [score, best, game]);
  useEffect(() => {
    const pause = () => status((p) => (p === "Playing" ? "Paused" : p));
    const observer = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) pause();
    });
    observer.observe(area.current!);
    window.addEventListener("blur", pause);
    return () => {
      observer.disconnect();
      window.removeEventListener("blur", pause);
    };
  }, []);
  useEffect(() => {
    if (puzzle) return;
    const c = canvas.current!.getContext("2d")!;
    function draw() {
      const s = data.current;
      c.fillStyle = "#101015";
      c.fillRect(0, 0, 200, 200);
      for (let j = 0; j < 400; j++) {
        c.fillStyle = "#30303d";
        c.fillRect((j % 20) * 10 + 4, Math.floor(j / 20) * 10 + 4, 1, 1);
      }
      function sprite(n: number, shape: string[], color: string) {
        c.fillStyle = color;
        shape.forEach((row, y) =>
          [...row].forEach((bit, x) => {
            if (bit === "1")
              c.fillRect(
                (n % 20) * 10 + x * 2,
                Math.floor(n / 20) * 10 + y * 2,
                2,
                2,
              );
          }),
        );
      }
      if (game === 2 || game === 4) {
        renderAction(c, s.action, game === 2);
        return;
      }
      if (!game) {
        c.shadowColor = "#bfff36";
        c.shadowBlur = 4;
        s.tail.forEach((n, i) => {
          c.fillStyle = i ? "#acff47" : "#fffde8";
          c.fillRect((n % 20) * 10, Math.floor(n / 20) * 10, 9, 9);
        });
        c.shadowBlur = 0;
        sprite(
          s.food,
          ["00110", "01100", "11111", "11111", "01110"],
          "#ff6346",
        );
      } else {
        sprite(
          s.star,
          ["00100", "11111", "01110", "11111", "10001"],
          "#ffe756",
        );
        c.fillStyle = "#baa0ff";
        c.fillRect(s.ship * 10 - 10, 194, 30, 6);
        c.fillStyle = "#fff";
        c.fillRect(s.ship * 10 - 10, 190, 4, 6);
        c.fillRect(s.ship * 10 + 16, 190, 4, 6);
      }
    }
    draw();
    if (!running) return;
    if (game === 2 || game === 4) {
      const s = data.current;
      let last = performance.now(),
        id = 0,
        over = false;
      function loop(now: number) {
        last = Math.max(last, now - 80);
        while (now - last >= 16 && !over) {
          last += 16;
          actionStep(
            s.action,
            game === 2,
            (n) => {
              points((s.score += n));
              beep();
            },
            () => {
              beep(120);
              life(--s.lives);
              if (!s.lives) {
                over = true;
                status("Game over");
              }
            },
            () => {
              over = true;
              status("You win");
            },
          );
        }
        draw();
        if (!over) id = requestAnimationFrame(loop);
      }
      id = requestAnimationFrame(loop);
      return () => cancelAnimationFrame(id);
    }
    let timer = 0;
    function tick() {
      const s = data.current;
      let end: Phase | undefined;
      if (game === 0) {
        s.dir = s.next;
        const head = s.tail[0],
          n = head + s.dir;
        if (
          n < 0 ||
          n >= 400 ||
          Math.abs((n % 20) - (head % 20)) > 1 ||
          s.tail.slice(0, -1).includes(n)
        )
          end = "Game over";
        else {
          s.tail.unshift(n);
          if (n === s.food) {
            s.score++;
            if (s.tail.length === 400) end = "You win";
            else
              while (s.tail.includes(s.food))
                s.food = Math.floor(Math.random() * 400);
          } else s.tail.pop();
        }
      } else {
        s.star += 20;
        if (s.star >= 380) {
          if (Math.abs((s.star % 20) - s.ship) <= 1) s.score++;
          else if (--s.lives === 0) end = "Game over";
          life(s.lives);
          s.star = Math.floor(Math.random() * 20);
        }
      }
      points(s.score);
      draw();
      if (end) status(end);
      else
        timer = window.setTimeout(
          tick,
          Math.max(62, (game ? 140 : 190) - s.score * 5),
        );
    }
    timer = window.setTimeout(tick, 200);
    return () => clearTimeout(timer);
  }, [game, running, phase]);
  function steer(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!running || game !== 2) return;
    const r = e.currentTarget.getBoundingClientRect();
    data.current.action.paddle = Math.max(
      22,
      Math.min(178, ((e.clientX - r.left) * 200) / r.width),
    );
  }
  const label = running
    ? "Pause"
    : phase === "Paused"
      ? "Resume"
      : phase === "Ready"
        ? "Start game"
        : "Play again";
  return (
    <div
      id="arcade"
      ref={area}
      tabIndex={-1}
      className={"arcade reveal" + (full ? " expanded" : "")}
      onKeyDown={(e) => {
        if (e.target instanceof HTMLInputElement) return;
        if (directions.includes(e.key) && !puzzle) {
          e.preventDefault();
          turn(directions.indexOf(e.key));
        }
        if (
          e.key === " " &&
          (e.target === area.current || e.target === canvas.current)
        ) {
          e.preventDefault();
          if (!e.repeat) play();
        }
      }}
    >
      <div className="cabMenu">
        <small>BB POCKET ARCADE</small>
        <h3>Press play.</h3>
        <div className="games">
          {[0, 2, 3, 4, 5, 6, 7, 1].map((i, k) => (
            <button
              key={i}
              aria-pressed={game === i}
              onClick={() => {
                reset(i);
                beep(330);
              }}
            >
              <span>{i === 1 ? "+" : "0" + (k + 1)}</span>
              {games[i]}
            </button>
          ))}
        </div>
      </div>
      <div className="console">
        <div className="cabTop">
          <strong>{games[game]}</strong>
          <button aria-label="Sound" aria-pressed={sound} onClick={toggleSound}>
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button
            aria-label={full ? "Exit fullscreen" : "Fullscreen"}
            onClick={fullscreen}
          >
            {full ? <Minimize2 /> : <Maximize2 />}
          </button>
        </div>
        <p>{instructions[game]}</p>
        <div className="scores">
          <span>PTS {score}</span>
          {[1, 2, 4].includes(game) && <span>HP {lives}</span>}
          <span>BEST {best}</span>
        </div>
        <div className="screen">
          <div inert={!running}>
            {puzzle ? (
              <Puzzles
                key={session}
                game={game}
                running={running}
                score={(n) => {
                  points((x) => x + n);
                  beep();
                }}
                finish={(win) => status(win ? "You win" : "Game over")}
                beep={beep}
              />
            ) : (
              <canvas
                ref={canvas}
                width={200}
                height={200}
                tabIndex={0}
                aria-label={games[game] + " game board"}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  steer(e);
                  if (game === 4) turn(1);
                }}
                onPointerMove={(e) => {
                  if (e.buttons) steer(e);
                }}
              />
            )}
          </div>
          {!running && (
            <div className="cabOverlay" role="status">
              <button onClick={play}>{phase} ▶</button>
            </div>
          )}
        </div>
        <div className="pad">
          <button
            className="launch"
            aria-label={label}
            title={label}
            onClick={play}
          >
            {running ? <Pause /> : <Play />}
            {puzzle && label}
          </button>
          {!puzzle &&
            [ArrowLeft, ArrowUp, ArrowDown, ArrowRight].map((Icon, i) =>
              game === 4 ? (
                i === 1 ? (
                  <button key={i} onClick={() => turn(i)}>
                    JUMP ↑
                  </button>
                ) : null
              ) : game && i !== 0 && i !== 3 ? null : (
                <button
                  aria-label={directions[i]}
                  key={i}
                  onClick={() => turn(i)}
                >
                  <Icon />
                </button>
              ),
            )}
          <button aria-label="Reset game" onClick={() => reset(game)}>
            <RotateCcw />
          </button>
        </div>
      </div>
    </div>
  );
}
