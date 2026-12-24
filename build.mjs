// Gộp toàn bộ app (SDK + font + CSS) thành MỘT file dist/index.html
import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const out = await build({
  entryPoints: { app: "src/app.js", styles: "src/styles.css" },
  bundle: true, minify: true, write: false, outdir: "x", format: "iife",
  platform: "browser", target: ["es2022", "safari16"], charset: "utf8",
  loader: { ".woff2": "dataurl", ".woff": "empty" },
  // SDK có vài nhánh chỉ chạy trên Node (đọc profile đăng nhập) – không dùng trong trình duyệt
  external: ["node:*"], logLevel: "warning",
});
const get = (ext) => out.outputFiles.find((f) => f.path.endsWith(ext)).text;
const js = get(".js").replace(/<\/script/gi, "<\\/script");
const html = readFileSync("src/index.html", "utf8")
  .replace("/*CSS*/", () => get(".css"))
  .replace("/*JS*/", () => js);
mkdirSync("dist", { recursive: true });
writeFileSync("dist/index.html", html);
console.log(`dist/index.html  ${(html.length / 1024).toFixed(0)} KB`);
