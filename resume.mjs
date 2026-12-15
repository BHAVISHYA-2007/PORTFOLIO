import { chromium } from "playwright";
import { profile as p, projects } from "./src/profile.ts";
const b = await chromium.launch({ channel: "chrome" }),
  page = await b.newPage();
await page.setContent(`<style>body{font:14px/1.42 Arial;color:#171717;margin:55px}h1{font:bold 44px Arial;letter-spacing:-2px;margin:0}h2{font:700 16px monospace;color:#2444d0;border-top:2px solid;padding-top:10px;margin-top:24px;text-transform:uppercase}a{color:inherit}p{margin:8px 0}</style><h1>${p.name}</h1>IIoT engineering student · India<br><a href="mailto:${p.email}">${p.email}</a> · <a href="${p.social.LinkedIn}">LinkedIn</a> · <a href="${p.social.GitHub}">GitHub</a>
<h2>Education</h2>USAR, GGSIPU · Industrial Internet of Things · Second year
<h2>Selected projects</h2>${projects
  .slice(0, 5)
  .map(
    (x) =>
      "<p><b>" +
      x.title +
      "</b> — " +
      x.summary +
      (x.repo ? ' <a href="' + x.repo + '">Repository</a>' : "") +
      "</p>",
  )
  .join("")}
<h2>Tools & study areas</h2>${Object.entries(p.skills)
  .map(([k, v]) => "<p><b>" + k + "</b> · " + v + "</p>")
  .join("")}
<h2>Campus & community</h2>Google Student Ambassador 2026 · Bronze – The Explorer · GirlScript Summer of Code ambassador and contributor · ACTS-EDC executive member · Brainwave 2026 organizing team · Delhiverse hackathon team`);
await page.pdf({ path: "public/Bhavishya-Bhati.pdf", format: "A4" });
await b.close();

