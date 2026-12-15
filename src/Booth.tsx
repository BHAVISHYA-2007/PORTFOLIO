import { useEffect, useRef, useState } from "react";
import { Camera, Download, Upload } from "lucide-react";
const palettes = {
  Acid: ["#121214", "#394124", "#879d49", "#c6ff4d", "#f7f9d9"],
  Violet: ["#110c28", "#483499", "#8466e5", "#c9b8ff", "#fff0ed"],
  Sunset: ["#260d24", "#831d39", "#ea4141", "#ff945f", "#ffe3b0"],
};
export function Booth() {
  const video = useRef<HTMLVideoElement>(null),
    card = useRef<HTMLCanvasElement>(null),
    raw = useRef(document.createElement("canvas")),
    request = useRef(0);
  const [mode, set] = useState<"empty" | "starting" | "live" | "still">(
      "empty",
    ),
    [error, warn] = useState(""),
    [name, sign] = useState(""),
    [palette, color] = useState<keyof typeof palettes>("Acid"),
    [size, resize] = useState(64);
  const stream = useRef<MediaStream | null>(null);
  function stop() {
    request.current++;
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    if (video.current) video.current.srcObject = null;
  }
  useEffect(() => {
    const hide = () => {
      if (document.hidden && stream.current) {
        stop();
        set("empty");
      }
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);
  async function camera() {
    stop();
    warn("");
    set("starting");
    const id = request.current;
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      if (id !== request.current || document.hidden) {
        s.getTracks().forEach((t) => t.stop());
        if (id === request.current) set("empty");
        return;
      }
      stream.current = s;
      video.current!.srcObject = s;
      await video.current!.play();
      if (id === request.current) set("live");
    } catch {
      if (id === request.current) {
        stop();
        set("empty");
        warn(
          "Camera unavailable. Allow camera access on HTTPS or localhost, or choose a photo.",
        );
      }
    }
  }
  function capture(
    source: CanvasImageSource,
    w: number,
    h: number,
    mirror = false,
  ) {
    const r = raw.current;
    r.width = r.height = 640;
    const a = r.getContext("2d")!,
      side = Math.min(w, h);
    if (mirror) {
      a.translate(640, 0);
      a.scale(-1, 1);
    }
    a.drawImage(
      source,
      (w - side) / 2,
      (h - side) / 2,
      side,
      side,
      0,
      0,
      640,
      640,
    );
    stop();
    set("still");
  }
  async function upload(file?: File) {
    if (!file) return;
    stop();
    set("starting");
    warn("");
    const id = request.current;
    try {
      const img = await createImageBitmap(file);
      if (id === request.current) capture(img, img.width, img.height);
      img.close();
    } catch {
      if (id === request.current) {
        set("empty");
        warn("Try a JPEG, PNG or WebP photo.");
      }
    }
  }
  useEffect(() => {
    if (mode !== "still") return;
    const temp = document.createElement("canvas");
    temp.width = temp.height = size;
    const c = temp.getContext("2d")!,
      out = card.current!.getContext("2d")!,
      inks = palettes[palette];
    c.drawImage(raw.current, 0, 0, size, size);
    const pixels = c.getImageData(0, 0, size, size).data;
    out.fillStyle = inks[3];
    out.fillRect(0, 0, 768, 960);
    out.fillStyle = inks[0];
    out.fillRect(20, 20, 728, 920);
    out.font = "bold 30px monospace";
    out.fillStyle = inks[3];
    out.fillText("BB.   PIXEL BOOTH", 48, 73);
    out.fillText(size + " PX", 600, 73);
    for (let i = 0; i < size * size; i++) {
      const j = i * 4,
        l = pixels[j] * 0.299 + pixels[j + 1] * 0.587 + pixels[j + 2] * 0.114;
      const d = [-19, 9, 18, -8][(i % 2) + 2 * (Math.floor(i / size) % 2)];
      out.fillStyle = inks[Math.min(4, Math.max(0, Math.floor((l + d) / 51)))];
      out.fillRect(
        48 + ((i % size) * 672) / size,
        106 + (Math.floor(i / size) * 672) / size,
        Math.ceil(672 / size),
        Math.ceil(672 / size),
      );
    }
    out.font = "bold 60px sans-serif";
    out.fillStyle = inks[3];
    out.fillText(name.trim().toUpperCase() || "GUEST", 48, 855, 670);
    out.font = "22px monospace";
    out.fillText("BHAVISHYA BHATI   +   CREATIVE LAB", 48, 904);
  }, [mode, name, palette, size]);
  return (
    <div className="booth">
      <div className="boothShot">
        <video hidden={mode !== "live"} muted playsInline ref={video} />
        <canvas
          hidden={mode !== "still"}
          width={768}
          height={960}
          ref={card}
          aria-label="Pixel portrait card"
        />
        {(mode === "empty" || mode === "starting") && (
          <div>
            <Camera size={58} />
            {mode === "empty" ? "FRAME YOUR PORTRAIT" : "PREPARING…"}
          </div>
        )}
      </div>
      <div>
        <small>PRIVATE ON THIS DEVICE</small>
        <p>
          Use your camera or choose a photo. Your image stays in this browser.
        </p>
        <div className="extrasRow">
          {mode === "live" ? (
            <>
              <button
                onClick={() => {
                  const v = video.current!;
                  capture(v, v.videoWidth, v.videoHeight, true);
                }}
              >
                Capture
              </button>
              <button
                onClick={() => {
                  stop();
                  set("empty");
                }}
              >
                Stop
              </button>
            </>
          ) : (
            <button disabled={mode === "starting"} onClick={camera}>
              <Camera />
              Start camera
            </button>
          )}
          <label className="fileBtn">
            <Upload />
            Choose photo
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                upload(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
        </div>
        {error && <p role="alert">{error}</p>}
        {mode === "still" && (
          <>
            <label>
              Card name
              <input
                maxLength={18}
                placeholder="Guest"
                value={name}
                onChange={(e) => sign(e.target.value)}
              />
            </label>
            <div className="extrasRow">
              {(Object.keys(palettes) as (keyof typeof palettes)[]).map((k) => (
                <button
                  key={k}
                  aria-pressed={palette === k}
                  onClick={() => color(k)}
                >
                  {k}
                </button>
              ))}
            </div>
            <label>
              Resolution · {size} px
              <input
                type="range"
                min="24"
                max="120"
                step="8"
                value={size}
                onChange={(e) => resize(+e.target.value)}
              />
            </label>
            <button
              className="saveCard"
              onClick={() => {
                const a = document.createElement("a");
                a.href = card.current!.toDataURL();
                a.download = "BB-pixel-card.png";
                a.click();
              }}
            >
              <Download />
              Save PNG
            </button>
          </>
        )}
      </div>
    </div>
  );
}
