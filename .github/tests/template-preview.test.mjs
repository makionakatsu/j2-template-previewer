import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const root = new URL("../../", import.meta.url);
const source = readFileSync(new URL("template_checker.js", root), "utf8");
const preview = {
  console: { log() {} },
  document: { readyState: "loading", addEventListener() {} },
  window: { location: { href: "https://preview.test/" } },
};
runInNewContext(source, preview, { filename: "template_checker.js", timeout: 1000 });

test("rewrites the supported Jinja slice and join syntax for the preview", () => {
  const input = "{% for section in sections[:4] %}{{ hosts|join('・') }}{% endfor %}";
  const expected = "{% for section in sections %}{{ hosts }}{% endfor %}";
  assert.equal(preview.convertJinja2ToNunjucks(input), expected);
  assert.equal(preview.convertJinja2ToNunjucks("<h1>{{ title }}</h1>"), "<h1>{{ title }}</h1>");
});

test("the public page loads the preview script", () => {
  const page = readFileSync(new URL("index.html", root), "utf8");
  assert.match(page, /<script src="\.\/template_checker\.js"><\/script>/);
});
