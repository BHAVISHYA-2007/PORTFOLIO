import { useEffect, useState, useRef } from "react";
const logos = import.meta.glob<string>("./logos/*.svg", {
  eager: true,
  query: "?inline",
  import: "default",
});
const symbols = [
  "react",
  "python",
  "javascript",
  "typescript",
  "arduino",
  "git",
  "mongodb",
  "figma",
];
function shuffle<T>(items: T[]) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const snippets = [
  "const sum = a + b;",
  'console.log("Hi");',
  "let count = 0;",
  "if (ready) run();",
  "return x * 2;",
  "items.push(42);",
  "const ok = true;",
  "n += 1;",
  "arr.map(x => x * x);",
  "while (n > 0) n--;",
];
const bugs = [
  [
    "Return the last item",
    "const last = a[a.length];",
    "a[a.length - 1]",
    "a[0]",
    "a[a.length + 1]",
  ],
  [
    "Compare without assigning",
    "if (x = 5) run();",
    "x === 5",
    "x += 5",
    "x = 5",
  ],
  [
    "Print 0 through 4",
    "for(let i=0; i<=5; i++)",
    "i < 5",
    "i === 5",
    "i <= 3",
  ],
  ["Return the square", "x => x ^ 2", "x ** 2", "x + x", "x / 2"],
  [
    "Convert a decimal string to a number",
    'const n = "12.5" + 0;',
    'Number("12.5")',
    'parseInt("12.5")',
    "String(12.5)",
  ],
  [
    "Append a value in place",
    "arr.add(x);",
    "arr.push(x)",
    "arr.slice(x)",
    "arr.pop(x)",
  ],
  [
    "Run after one second",
    "setTimeout(go(), 1000);",
    "setTimeout(go, 1000)",
    "go()",
    "setTimeout(go, 1)",
  ],
];
const rotate = (v: number) => ((v << 1) & 15) | (v >> 3);
// Solved route in clockwise bit order: north, east, south, west.
const route = [2, 10, 10, 12, 6, 10, 10, 9, 3, 10, 10, 12, 2, 10, 10, 9];
function powered(tiles: number[]) {
  const seen = new Set<number>([0]);
  for (const i of seen)
    [-4, 1, 4, -1].forEach((d, k) => {
      const j = i + d;
      if (j < 0 || j >= 16 || Math.abs((i % 4) - (j % 4)) > 1) return;
      if (tiles[i] & (1 << k) && tiles[j] & (1 << ((k + 2) % 4))) seen.add(j);
    });
  return seen;
}
export function Puzzles({
  game,
  running,
  finish,
  score,
  beep,
}: {
  game: number;
  running: boolean;
  finish: (win: boolean) => void;
  score: (n: number) => void;
  beep: () => void;
}) {
  const [tiles, setTiles] = useState(() =>
    route.map((v) =>
      Array.from({ length: 1 + Math.floor(Math.random() * 3) }).reduce<number>(
        (n) => rotate(n),
        v,
      ),
    ),
  );
  const [moves, move] = useState(0),
    [deck] = useState(() => shuffle([...symbols, ...symbols])),
    [up, flip] = useState<number[]>([]),
    [pairs, match] = useState<number[]>([]);
  const [typed, type] = useState(""),
    [round, next] = useState(0),
    [time, setTime] = useState(60),
    [order] = useState(() => shuffle(snippets)),
    [errors, wrong] = useState<string[]>([]),
    [questions] = useState(() =>
      shuffle(bugs).map((b) => ({ b, choices: shuffle(b.slice(2)) })),
    );
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!running || up.length !== 2) return;
    const t = setTimeout(() => flip([]), 750);
    return () => clearTimeout(t);
  }, [up, running]);
  useEffect(() => {
    if (!running || game !== 6) return;
    field.current?.focus({ preventScroll: true });
    const t = setInterval(() => setTime((n) => Math.max(0, n - 1)), 1000);
    return () => clearInterval(t);
  }, [running, game]);
  useEffect(() => {
    if (time === 0 && running) finish(round > 0);
  }, [time, running, finish, round]);
  const live = powered(tiles);
  if (game === 3)
    return (
      <div className="boardPuzzle">
        <div className="tileGrid">
          {tiles.map((v, i) => (
            <button
              key={i}
              aria-label={"Rotate tile " + (i + 1)}
              className={live.has(i) ? "lit" : ""}
              onClick={() => {
                if (!running) return;
                const copy = [...tiles];
                copy[i] = rotate(v);
                setTiles(copy);
                move(moves + 1);
                beep();
                if (powered(copy).size === 16) {
                  score(Math.max(1, 1000 - 10 * (moves + 1)));
                  finish(true);
                }
              }}
            >
              <svg viewBox="0 0 40 40">
                {[1, 2, 4, 8].map((mask, k) =>
                  v & mask ? (
                    <path
                      key={mask}
                      transform={"rotate(" + k * 90 + " 20 20)"}
                      stroke="currentColor"
                      strokeWidth="4"
                      d="M20 20V0"
                    />
                  ) : null,
                )}
                <circle
                  cx="20"
                  cy="20"
                  r={i === 0 ? 9 : 5}
                  fill="currentColor"
                />
              </svg>
            </button>
          ))}
        </div>
        <span>
          {live.size} OF 16 ON · {moves} TURNS
        </span>
      </div>
    );
  if (game === 5)
    return (
      <div className="boardPuzzle">
        <div className="tileGrid">
          {deck.map((name, i) => {
            const open = up.includes(i) || pairs.includes(i);
            return (
              <button
                key={i}
                aria-label={open ? name : "Card " + (i + 1)}
                className={open ? "flipped" : ""}
                onClick={() => {
                  if (!running || up.length === 2 || open) return;
                  beep();
                  if (!up.length) {
                    flip([i]);
                    return;
                  }
                  move(moves + 1);
                  if (deck[up[0]] === name) {
                    match([...pairs, up[0], i]);
                    flip([]);
                    score(Math.max(1, 125 - 3 * moves));
                    if (pairs.length === 14) finish(true);
                  } else flip([...up, i]);
                }}
              >
                {open ? (
                  <img src={logos["./logos/" + name + ".svg"]} alt={name} />
                ) : (
                  "?"
                )}
              </button>
            );
          })}
        </div>
        <span>
          {pairs.length / 2} OF 8 PAIRS · {moves} TRIES
        </span>
      </div>
    );
  if (game === 6) {
    const target = order[round % order.length];
    return (
      <div className="boardPuzzle">
        <span>
          {time}s · {round} CLEARED
        </span>
        <code>{target}</code>
        <input
          ref={field}
          aria-label="Type snippet"
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          onPaste={(e) => e.preventDefault()}
          value={typed}
          onChange={(e) => {
            if (!running || !time) return;
            const value = e.target.value;
            if (value === target) {
              type("");
              next(round + 1);
              score(value.length);
            } else type(value);
          }}
        />
        <span>
          {target.startsWith(typed) ? "MATCH THE LINE" : "CHECK YOUR INPUT"}
        </span>
      </div>
    );
  }
  const { b, choices } = questions[round];
  return (
    <div className="boardPuzzle debug">
      <span>
        JS · {round + 1} OF {questions.length}
      </span>
      <b>{b[0]}</b>
      <code>{b[1]}</code>
      {choices.map((s) => (
        <button
          key={s}
          disabled={errors.includes(s)}
          onClick={() => {
            if (!running) return;
            if (s !== b[2]) {
              wrong([...errors, s]);
              return;
            }
            score(100 - errors.length * 35);
            wrong([]);
            if (round === questions.length - 1) finish(true);
            else next(round + 1);
          }}
        >
          {s}
        </button>
      ))}
    </div>
  );
}
