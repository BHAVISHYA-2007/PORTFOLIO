import fs from "node:fs";
let html = fs.readFileSync("dist/index.html", "utf8");
function uri(path) {
  let type = path.endsWith("mp4")
    ? "video/mp4"
    : path.endsWith("pdf")
      ? "application/pdf"
      : path.endsWith("svg")
        ? "image/svg+xml"
        : path.endsWith("webp")
          ? "image/webp"
          : path.endsWith("woff2")
            ? "font/woff2"
            : "font/woff";
  return "data:" + type + ";base64," + fs.readFileSync(path).toString("base64");
}
let js = fs.readFileSync("dist/" + html.match(/src="([^"]+.js)"/)[1], "utf8");
let css = fs
  .readFileSync("dist/" + html.match(/href="([^"]+.css)"/)[1], "utf8")
  .replace(
    /url\((?:["']?)([^"')]+\.woff2?)(?:["']?)\)/g,
    (_, name) => "url(" + uri("dist/assets/" + name) + ")",
  );
for (let name of [
  ...fs.readdirSync("dist/media").map((n) => "media/" + n),
  "bhati.webp",
  "dashboard.webp",
  "Bhavishya-Bhati.pdf",
])
  js = js.replaceAll("./" + name, uri("dist/" + name));
html = html
  .replace(/<script .*?<\/script>/, "")
  .replace(/<link rel="stylesheet"[^>]*>/, () => "<style>" + css + "</style>")
  .replace("./bb.svg", uri("dist/bb.svg"))
  .replace(
    "</body>",
    () =>
      '<script type="module">' +
      js.replaceAll("</script", "<\\/script") +
      "</script></body>",
  );
fs.writeFileSync("Portfolio.html", html);
