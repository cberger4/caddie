// Bundle the production app and downloads for opening from a local file.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
const files = {};
for (const file of readdirSync("dist/guides")) {
  const mime = file.endsWith(".pdf")
    ? "application/pdf"
    : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  files[file] =
    "data:" +
    mime +
    ";base64," +
    readFileSync("dist/guides/" + file).toString("base64");
}
const html = readFileSync("dist/index.html", "utf8")
  .replace(
    /<script [^>]*src="([^"]+)"><\/script>/,
    (_, path) =>
      "<script>window.fairwayFiles=" +
      JSON.stringify(files) +
      '</script><script type="module">' +
      readFileSync("dist/" + path, "utf8").replaceAll(
        "</script",
        "<\\/script",
      ) +
      "</script>",
  )
  .replace(
    /<link rel="stylesheet" [^>]*href="([^"]+)">/,
    (_, path) => "<style>" + readFileSync("dist/" + path, "utf8") + "</style>",
  );
const notices = readFileSync("public/THIRD-PARTY-NOTICES.txt", "utf8");
writeFileSync(
  "dist/Fairway.html",
  html.replace(
    "</body>",
    () =>
      "<template>" +
      notices.replaceAll("&", "&amp;").replaceAll("<", "&lt;") +
      "</template></body>",
  ),
);
