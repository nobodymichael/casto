import {
  readFileSync as read,
  writeFileSync as write,
  readdirSync,
} from "node:fs";
const assets = "dist/assets/";
const contents = (ext) =>
  read(assets + readdirSync(assets).find((n) => n.endsWith(ext)), "utf8");
const style = contents(".css").replace(
  /url\(\/casto\/assets\/([^)]+)\)/g,
  (_, name) =>
    "url(data:font/woff2;base64," +
    read(assets + name).toString("base64") +
    ")",
);
const html = read("dist/index.html", "utf8")
  .replace(/<link[^>]*>/g, "")
  .replace(
    /<script.*?<\/script>/,
    () =>
      "<style>" +
      style +
      '</style><script type="module">' +
      contents(".js").replaceAll("</script", "<\\/script") +
      "</script>",
  );
write("dist/CASTO.html", html);
