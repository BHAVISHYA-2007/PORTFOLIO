import { useEffect, useState } from "react";
import "@fontsource/anton/latin-400.css";
import "./opening.css";

const portraits = [
  "./media/editorial.webp", "./media/f86.webp", "./media/f129.webp",
  "./media/f105.webp", "./media/13.webp", "./media/f5.webp",
  "./media/f68.webp", "./media/f1.webp", "./media/f101.webp",
];
// The middle reel travels in reverse.
const reels = [[5, 6, 8, 7, 0], [4, 2, 1, 3, 0], [1, 4, 7, 6, 2]];

export function Preloader() {
  const [visible, show] = useState(
    () =>
      !matchMedia("(prefers-reduced-motion: reduce)").matches &&
      (!location.hash || location.hash === "#home"),
  );
  useEffect(() => {
    if (!visible) return;
    const finish = () => show(false);
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
    };
    const reveal = () => window.dispatchEvent(new Event("enterPortfolio"));
    // Start the hero as the stage dissolves at 85% of seven seconds.
    const lead = setTimeout(reveal, 5950);
    const timer = setTimeout(finish, 7000);
    window.addEventListener("keydown", escape);
    window.addEventListener("wheel", finish, { once: true });
    window.addEventListener("touchmove", finish, { once: true });
    return () => {
      clearTimeout(timer);
      clearTimeout(lead);
      reveal();
      window.removeEventListener("keydown", escape);
      window.removeEventListener("wheel", finish);
      window.removeEventListener("touchmove", finish);
    };
  }, [visible]);
  if (!visible) return null;
  return (
    <div className="opening">
      <div className="film" aria-hidden>
        {reels.map((frames, index) => (
          <div className="reel" key={index}>
            {frames.map(id => (
              <img key={id} src={portraits[id]} alt=""
                fetchPriority={id === 0 ? "high" : "auto"} />
            ))}
          </div>
        ))}
      </div>
      <div className="mast">
        <div className="metal">BHAVISHYA BHATI</div>
      </div>
      <button onClick={() => show(false)}>Skip intro ↗</button>
      <div className="countdown" />
    </div>
  );
}
