import { FaGithub, FaLinkedin, FaInstagram } from "react-icons/fa6";
import { scrollProject } from "./motion";
import { Minimap, Assembly, Wall, Trace } from "./ScrollStudio";
import { launch } from "./Extras";
import { AboutPortrait } from "./AboutPortrait";
import { Sticker } from "./Stickers";
import { createRoot } from "react-dom/client";
import { useEffect, useState, useRef } from "react";
import {
  ArrowUpRight,
  ArrowDown,
  ArrowUp,
  Menu,
  X,
  MapPin,
  Asterisk,
  Globe,
} from "lucide-react";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/syne";
import "@fontsource/archivo-black/latin-400.css";
import "@fontsource/dm-mono/latin-400.css";
import "@fontsource/caveat/latin-700.css";
import "./style.css";
import { profile as p } from "./profile";
import { Preloader, AnimatedText, Heading, useMotion } from "./motion";
import { Portrait } from "./Portrait";
import { Projects } from "./Projects";
import { Contact, Resume, Social } from "./Contact";
import { Lab } from "./Lab";
const nav = [
  "Home",
  "About",
  "Skills",
  "Projects",
  "Journey",
  "Lab",
  "Contact",
];
function Logo() {
  return (
    <a className="logo" href="#home" aria-label="Bhavishya Bhati home">
      BB<span>.</span>
    </a>
  );
}
function Header() {
  const [open, toggle] = useState(false),
    [active, set] = useState("Home");
  useEffect(() => {
    if (location.hash)
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    const update = () => {
      set(
        nav
          .filter(
            (n) =>
              document.getElementById(n.toLowerCase())!.getBoundingClientRect()
                .top <
              innerHeight * 0.4,
          )
          .pop() || "Home",
      );
      document.body.classList.toggle("scrolled", scrollY > 50);
      document.documentElement.style.setProperty(
        "--read",
        String(
          scrollY /
            Math.max(1, document.documentElement.scrollHeight - innerHeight),
        ),
      );
    };
    window.addEventListener("scroll", update);
    update();
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") toggle(false);
      }}
    >
      <Logo />
      <nav className={open ? "open" : ""}>
        {nav.map((n) => (
          <a
            key={n}
            data-name={n}
            href={"#" + n.toLowerCase()}
            aria-current={active === n ? "location" : undefined}
            onClick={() => toggle(false)}
          >
            {n}
          </a>
        ))}
      </nav>
      <a href="#contact" className="btn lime" onClick={() => toggle(false)}>
        Let’s talk <ArrowUpRight size={20} />
      </a>
      <button
        className="menu"
        aria-label="Toggle navigation"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}
function Marquee() {
  return (
    <div className="marquee">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} aria-hidden={i !== 0}>
          {[
            "Creative developer",
            "AI enthusiast",
            "IoT explorer",
            "Full-stack builder",
            "Cybersecurity",
          ].map((s) => (
            <span key={s}>
              {s}
              <Asterisk strokeWidth={3.5} />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
function Hero() {
  return (
    <>
      <section id="home">
        <div className="intro">
          <div className="location">
            <MapPin size={16} strokeWidth={2.5} />
            Based in {p.location}
          </div>
          <h1>
            <span className="scriptLine" aria-label={p.headline}>
              <span lang="hi">कल</span> <em>yaani</em>
            </span>
            <Sticker name="Orange star" styleName="starKey">
              <Asterisk aria-hidden strokeWidth={3.6} />
            </Sticker>
            <AnimatedText text={p.first} />
          </h1>
          <h3>{p.tagline}</h3>
          <p>{p.intro}</p>
          <div className="flex flex-wrap gap-4">
            <a className="btn lime" href="#projects">
              View projects <ArrowDown size={20} />
            </a>
            <Resume />
            <button className="try" onClick={() => launch(0)}>
              Ask ME AI ↗
            </button>
            <a className="try" href="#arcade">
              Play arcade ↗
            </a>
          </div>
        </div>
        <Portrait />
        <div className="bottom">
          <Social />
          <a href="#about">
            Scroll down <ArrowDown size={17} />
          </a>
        </div>
      </section>
      <Marquee />
    </>
  );
}
function About() {
  return (
    <section id="about" className="pair">
      <div className="photo reveal">
        <AboutPortrait />
        <b>Always experimenting.</b>
        <b>Learning by building.</b>
      </div>
      <div>
        <Heading
          label="01 | About me"
          title="A little about the human behind the code."
        />
        {p.bio.map((t) => (
          <p className="reveal" key={t}>
            {t}
          </p>
        ))}
        <a className="eventPortrait" href="./bhati.webp">
          <img src="./bhati.webp" alt="Bhavishya Bhati at the podium during Brainwave 2026" width="64" height="80" loading="lazy" />
          <span>Brainwave 2026 ↗<small>ACTS-EDC · Organizing team</small></span>
        </a>
      </div>
    </section>
  );
}
import { Skills } from "./Toolbox";
function Ambassador() {
  return (
    <div className="ambassador">
      <img src="./media/star.webp" alt="Gemini" />
      GID: {p.gid}
    </div>
  );
}
function Evidence({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <figure>
      <button
        aria-label={"Enlarge " + alt}
        onClick={() => ref.current?.showModal()}
      >
        <img src={src} loading="lazy" alt={alt} />
        <span>View full size ↗</span>
      </button>
      <dialog
        data-lenis-prevent
        className="proof"
        ref={ref}
        aria-label={alt}
        onClick={() => ref.current?.close()}
      >
        <button className="close" aria-label="Close image">
          <X />
        </button>
        <img loading="lazy" src={src} alt={alt} />
      </dialog>
    </figure>
  );
}
function Journey() {
  return (
    <section id="journey">
      <Heading label="04 | Journey" title="The journey so far." />
      <Trace />
      <div className="timeline">
        {p.journey.map(([t, v]) => (
          <div className="reveal" key={t}>
            {p.badges[t] && (
              <img
                className="journeyLogo"
                width="76"
                height="76"
                loading="lazy"
                src={p.badges[t]}
                alt={t}
              />
            )}{" "}
            {t === "Google Student Ambassador" && <Ambassador />}
            <h3>{t}</h3>
            <p>{v}</p>
          </div>
        ))}
      </div>
      <Heading
        label="05 | Achievements"
        title="Small wins. Bigger ambitions."
      />
      <div className="honors" id="achievements">
        {p.awards.map((a) => (
          <article className="reveal" key={a.title}>
            {a.image && <Evidence src={a.image} alt={a.alt} />}
            <div>
              {a.link && <Ambassador />}
              <small>{a.date}</small>
              <h3>{a.title}</h3>
              <p>{a.text}</p>
              {a.link && <a href={a.link}>View LinkedIn post ↗</a>}
            </div>
          </article>
        ))}
      </div>
      <div className="wins">
        {p.wins.map(([t, v], i) => (
          <div className={"tone" + i + " reveal"} key={t}>
            <Globe />
            <h3>{t}</h3>
            <small>{v}</small>
          </div>
        ))}
      </div>
      <Trace />
      <Wall />
      <div className="certs" id="credentials">
        <h3>Certifications</h3>
        {p.credentials.map((c) => (
          <details key={c.issuer} name="credentials">
            <summary>
              <span className="seal">
                <img loading="lazy" src={c.logo} alt="" />
              </span>
              <span className="credentialTitle">
                <small>{c.issuer}</small>
                <strong>{c.title}</strong>
              </span>
              {c.date && <time dateTime="2025-11">{c.date}</time>}
              <span className="fold" aria-hidden="true">
                +
              </span>
            </summary>
            <section className="issuerInfo">
              <p>{c.full}</p>
              <a href={c.url} target="_blank" rel="noreferrer">
                Visit {c.issuer} <ArrowUpRight size={16} />
              </a>
            </section>
          </details>
        ))}
        <a href={p.social.LinkedIn}>LinkedIn profile ↗</a>
      </div>
    </section>
  );
}
const socialMarks = {
  GitHub: FaGithub,
  LinkedIn: FaLinkedin,
  Instagram: FaInstagram,
};
function Footer() {
  return (
    <footer className="dark signoff">
      <div className="farewell">
        <Logo />
        <a className="lastWord" href="#contact">
          If you made it this far,
          <br />
          tell me what you’re <em>building.</em>
        </a>
        <div className="socialStamps" role="group" aria-label="Social profiles">
          {(Object.keys(socialMarks) as (keyof typeof socialMarks)[]).map(
            (name) => {
              const Mark = socialMarks[name];
              return (
                <a
                  key={name}
                  href={p.social[name]}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name}
                >
                  <Mark aria-hidden="true" />
                  <span aria-hidden="true">{name} ↗</span>
                </a>
              );
            },
          )}
        </div>
        <a
          className="liftOff"
          aria-label="Back to top"
          href="#home"
          onClick={(e) => {
            if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
            e.preventDefault();
            history.replaceState(null, "", "#home");
            document
              .querySelector<HTMLElement>("header .logo")
              ?.focus({ preventScroll: true });
            if (matchMedia("(prefers-reduced-motion: reduce)").matches)
              window.scrollTo({ top: 0, behavior: "instant" });
            else scrollProject(0);
          }}
        >
          <svg className="orbitText" viewBox="0 0 120 120" aria-hidden="true">
            <defs>
              <path
                id="topRing"
                d="M60 60m-45 0a45 45 0 1 1 90 0a45 45 0 1 1 -90 0"
              />
            </defs>
            <text>
              <textPath href="#topRing" textLength="282" lengthAdjust="spacing">
                BACK TO TOP ✳ BACK TO TOP ✳{" "}
              </textPath>
            </text>
          </svg>
          <span>
            <ArrowUp strokeWidth={3} />
            <ArrowUp strokeWidth={3} />
          </span>
        </a>
      </div>
      <div className="footLine">
        <div className="footLinks" role="navigation" aria-label="Footer">
          {nav.map((n) => (
            <a key={n} href={"#" + n.toLowerCase()}>
              {n}
            </a>
          ))}
        </div>
        <small>
          © {new Date().getFullYear()} {p.name}
        </small>
      </div>
    </footer>
  );
}
function App() {
  useMotion();
  return (
    <>
      <Preloader />
      <div className="cursor" />
      <Header />
      <Minimap />
      <main>
        <Hero />
        <About />
        <Skills />
        <Assembly />
        <Projects />
        <Journey />
        <Lab />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
import "./mobile.css";

import "./night.css";

import "./show.css";

import "./play.css";

import "./studio.css";

import "./footer.css";
