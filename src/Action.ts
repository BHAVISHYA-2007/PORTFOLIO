export function actionState() {
  return {
    x: 100,
    y: 148,
    vx: 1.35,
    vy: -1.55,
    paddle: 100,
    bugs: Array.from({ length: 30 }, () => true),
    height: 0,
    jump: 0,
    wall: 218,
    chip: 130,
    chipY: 50,
    pace: 1.55,
  };
}
export type Action = ReturnType<typeof actionState>;
export function actionStep(
  a: Action,
  brick: boolean,
  score: (n: number) => void,
  miss: () => void,
  win: () => void,
) {
  if (brick) {
    a.x += a.vx;
    a.y += a.vy;
    if (a.x <= 3 || a.x >= 197) {
      a.vx *= -1;
      a.x = Math.min(197, Math.max(3, a.x));
    }
    if (a.y <= 3) a.vy = Math.abs(a.vy);
    if (a.vy > 0 && a.y >= 178 && a.y < 184 && Math.abs(a.x - a.paddle) < 25) {
      a.vx = (a.x - a.paddle) * 0.085;
      a.vy = -Math.sqrt(5 - a.vx * a.vx);
      a.y = 177;
    }
    if (a.y > 202) {
      miss();
      a.x = a.paddle;
      a.y = 146;
      a.vy = -1.7;
      a.vx = a.x > 100 ? -1 : 1;
    }
    for (let i = 0; i < 30; i++) {
      if (!a.bugs[i]) continue;
      const dx = a.x - (20 + (i % 6) * 32),
        dy = a.y - (22 + Math.floor(i / 6) * 14);
      if (Math.abs(dx) < 17 && Math.abs(dy) < 9) {
        a.bugs[i] = false;
        if (Math.abs(dx) - Math.abs(dy) > 8) a.vx *= -1;
        else a.vy *= -1;
        score(10);
        if (!a.bugs.some(Boolean)) win();
        break;
      }
    }
  } else {
    a.height += a.jump;
    a.jump -= 0.21;
    if (a.height <= 0) {
      a.height = 0;
      a.jump = 0;
    }
    a.wall -= a.pace;
    a.chip -= a.pace;
    const hit = a.wall < 42 && a.wall > 19 && a.height < 20;
    if (a.wall < 42 && a.wall > 19 && a.height < 20) {
      miss();
      a.wall = -16;
    }
    if (a.wall < -14) {
      a.wall = 210 + Math.random() * 60;
      a.pace = Math.min(3.2, a.pace + 0.09);
      if (!hit) score(1);
    }
    if (a.chip < 43 && a.chip > 18 && Math.abs(a.height + 8 - a.chipY) < 14) {
      score(10);
      a.chip = -20;
    }
    if (a.chip < -14) {
      a.chip = 215 + Math.random() * 90;
      a.chipY = Math.random() < 0.45 ? 9 : 48;
    }
  }
}
export function renderAction(
  c: CanvasRenderingContext2D,
  a: Action,
  brick: boolean,
) {
  function rect(x: number, y: number, w: number, h: number, ink: string) {
    c.fillStyle = ink;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  }
  const lime = "#c6ff4d",
    lav = "#c9b8ff",
    red = "#ff5938",
    black = "#101015";
  if (brick) {
    a.bugs.forEach((alive, i) => {
      if (!alive) return;
      const x = 20 + (i % 6) * 32,
        y = 22 + Math.floor(i / 6) * 14;
      rect(
        x - 14,
        y - 6,
        28,
        12,
        [red, "#ffbb50", lime, "#55ecff", lav][Math.floor(i / 6)],
      );
      ["01010", "11111", "01110", "11111", "01010"].forEach((line, j) =>
        [...line].forEach((v, k) => {
          if (v === "1") rect(x - 5 + k * 2, y - 5 + j * 2, 2, 2, black);
        }),
      );
    });
    rect(a.paddle - 22, 181, 44, 6, lav);
    rect(a.paddle - 17, 181, 34, 3, lime);
    rect(a.x - 3, a.y - 3, 6, 6, "white");
  } else {
    for (let i = 0; i < 12; i++) {
      const h = 20 + ((i * 37) % 70);
      rect(i * 18, 170 - h, 16, h, "#282141");
      for (let j = 0; j < h - 5; j += 10)
        rect(i * 18 + 4, 174 - h + j, 4, 3, "#645291");
    }
    rect(0, 170, 200, 3, lav);
    const y = 152 - a.height;
    rect(29, y, 13, 14, lime);
    rect(34, y + 3, 9, 4, black);
    rect(36, y + 4, 5, 2, "white");
    rect(25, y + 7, 4, 6, lav);
    rect(29, y + 14, 4, 4, lime);
    rect(37, y + 14, 4, 4, lime);
    rect(a.wall, 150, 11, 20, red);
    rect(a.wall + 3, 146, 5, 5, red);
    const t = 170 - a.chipY;
    for (let j = -4; j <= 4; j += 4) rect(a.chip - 3, t + j, 16, 2, "white");
    rect(a.chip, t - 6, 10, 12, "#45f8ff");
    rect(a.chip + 2, t - 4, 6, 8, black);
  }
}
