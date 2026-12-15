import { profile as p, projects } from "./profile";
const intents = {
  about:
    "hello hi hey who introduce yourself background bio location based city live interests",
  skills:
    "skills skill toolbox technologies tools languages programming stack tech know use proficient frontend backend hardware software",
  journey:
    "experience work history roles ambassador extracurricular organizations clubs campus leadership volunteering community open source internships",
  education:
    "school college university degree education major course year studying studies study student qualification engineering btech",
  projects:
    "projects project builds portfolio work built showcase featured made develop developed apps best demos show",
  awards:
    "awards wins prizes achievements recognition competitions hackathons won winner honors results rankings",
  certs: "certificates certifications courses credentials certified",
  contact:
    "contact email reach connect social linkedin github instagram hire resume cv collaboration",
};
type Topic = keyof typeof intents;
const words = (s: string): string[] =>
  s.toLowerCase().match(/[a-z0-9]+/g) || [];
const labels = Object.keys(intents) as Topic[];
const samples = labels.map((k) => words(intents[k]));
const vocab = new Set(samples.flat());
// Multinomial naive Bayes with Laplace smoothing and equal priors.
function classify(query: string[]): Topic | undefined {
  const known = query.filter((w) => vocab.has(w));
  if (!known.length) return;
  const scores = samples.map((row) =>
    known.reduce(
      (sum, w) =>
        sum +
        Math.log(
          (1 + row.filter((x) => x === w).length) / (row.length + vocab.size),
        ),
      0,
    ),
  );
  return labels[scores.indexOf(Math.max(...scores))];
}
export type Answer = {
  text: string;
  link?: string;
  label?: string;
  project?: number;
};
export function answer(input: string, previous?: number): Answer {
  const q = words(input),
    has = (s: string) => words(s).some((w) => q.includes(w));
  const matches = (s: string) =>
    (" " + q.join(" ") + " ").includes(" " + words(s).join(" ") + " ");
  const topic =
    classify(q) ??
    (matches("Bhavishya Bhati") || input.trim().toLowerCase() === "bhavishya"
      ? "about"
      : undefined);
  let index = projects.findIndex((x) => matches(x.title));
  const aliases: Record<string, string> = {
    "Delhi Sudarshan": "sudarshan complaints",
    "Q-fficient": "fficient",
    Suvidha: "kiosk",
    Tatva: "voice offline",
    "ESP32 MediaBox": "mediabox multimedia",
    "Predictive Analytics for Cybercrime": "cybercrime predictive",
  };
  if (index < 0)
    index = projects.findIndex((x) =>
      x.title === "Smart Home Resource Hub"
        ? matches("smart home")
        : has(aliases[x.title] || ""),
    );
  if (
    index < 0 &&
    previous != null &&
    has("it its this demo repo stack features github link role") &&
    !has("other projects skills")
  )
    index = previous;
  if (index >= 0) {
    const x = projects[index];
    const link = has("repo github code source") ? x.repo : x.live || x.repo;
    return {
      text:
        x.title +
        " — " +
        x.summary +
        "\n" +
        (x.features?.join(" · ") || x.category) +
        "\n" +
        x.tags.join(", ") +
        (x.role ? "\n" + x.role : ""),
      link: link || "#projects",
      label: link
        ? link === x.live
          ? "Live site"
          : "Repository"
        : "View projects",
      project: index,
    };
  }
  const award = p.awards.find(
    (x) =>
      matches(x.title.split(" · ")[0]) ||
      matches(
        x.title
          .split(" · ")[0]
          .replace("Google Student Ambassador", "Google Ambassador"),
      ),
  );
  const role =
    p.journey.find(
      ([t]) =>
        matches(t) ||
        (["USAR", "ACTS", "GirlScript"].includes(
          t.split(" ")[0].split("-")[0],
        ) &&
          has(t.split(" ")[0])) ||
        (t.startsWith("Google") && has("gemini gsa ambassador")),
    ) || (has("gssoc") ? p.journey[2] : undefined);
  if (award || role)
    return {
      text: [
        role?.join(" — "),
        award && [award.title, award.date, award.text].join(" · "),
      ]
        .filter(Boolean)
        .join("\n"),
      link: award ? "#achievements" : "#journey",
    };
  const stack = Object.entries(p.skills).filter(
    ([k, v]) =>
      matches(k) || has(k.split(" ")[0]) || v.split(", ").some(matches),
  );
  if (
    has("projects project") &&
    has("iot esp32 hardware ai react python web android")
  ) {
    const tags = q.filter((w) =>
      [
        "iot",
        "esp32",
        "hardware",
        "ai",
        "react",
        "python",
        "web",
        "android",
      ].includes(w),
    );
    const list = projects.filter((x) =>
      tags.some((t) =>
        words(x.tags.join(" ") + " " + x.category + " " + x.summary).includes(
          t === "hardware" ? "esp32" : t,
        ),
      ),
    );
    if (list.length)
      return {
        text: list.map((x) => x.title + " — " + x.summary).join("\n"),
        link: "#projects",
      };
  }
  if (stack.length && topic !== "contact")
    return {
      text: stack.map((x) => x.join(" — ")).join("\n"),
      link: "#skills",
    };
  const data: Record<Topic, Answer> = {
    about: {
      text: p.name + " · " + p.location + "\n" + p.bio.join(" "),
      link: "#about",
    },
    education: { text: p.journey[0].join(" — "), link: "#journey" },
    projects: {
      text:
        projects.map((x) => x.title).join(" · ") +
        "\nAsk about any project by name for details.",
      link: "#projects",
    },
    journey: {
      text: p.journey
        .slice(1)
        .map((x) => x.join(" — "))
        .join("\n"),
      link: "#journey",
    },
    skills: {
      text: Object.entries(p.skills)
        .map((x) => x.join(" — "))
        .join("\n"),
      link: "#skills",
    },
    awards: {
      text: p.awards.map((x) => x.title + " · " + x.date).join("\n"),
      link: "#achievements",
    },
    certs: { text: p.certificates.join("\n"), link: "#achievements" },
    contact: {
      text: p.email,
      link: has("resume cv")
        ? p.resume
        : has("github")
          ? p.social.GitHub
          : has("linkedin")
            ? p.social.LinkedIn
            : has("instagram")
              ? p.social.Instagram
              : "#contact",
      label: has("resume cv") ? "View résumé" : "Open contact or profile",
    },
  };
  return topic
    ? data[topic]
    : {
        text: "I couldn’t find that in the portfolio. Try a project name, a technology, or a question about Bhavishya’s education or awards.",
      };
}
