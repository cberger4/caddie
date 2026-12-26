// Bundle the production app for opening from a local file.
import { readFileSync, writeFileSync } from "node:fs";
const html = readFileSync("dist/index.html", "utf8")
  .replace(
    /<script [^>]*src="([^"]+)"><\/script>/,
    (_, path) =>
      '<script type="module">' +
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
writeFileSync("dist/THIRD-PARTY-NOTICES.txt", notices);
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
