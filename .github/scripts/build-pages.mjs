import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const root = new URL("../../", import.meta.url);
const dist = new URL("dist/", root);
const vendor = new URL("vendor/", dist);

mkdirSync(vendor, { recursive: true });
for (const file of ["index.html", "base.html", "template_checker.css", "template_checker.js"]) {
  copyFileSync(new URL(file, root), new URL(file, dist));
}
copyFileSync(require.resolve("nunjucks/browser/nunjucks.min.js"), new URL("nunjucks.min.js", vendor));
copyFileSync(require.resolve("nunjucks/LICENSE"), new URL("nunjucks-LICENSE.txt", vendor));
