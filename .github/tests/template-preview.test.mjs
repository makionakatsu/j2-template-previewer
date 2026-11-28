import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const root = new URL("../../dist/", import.meta.url);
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

test("the published Nunjucks bundle renders a template locally", () => {
  const page = readFileSync(new URL("index.html", root), "utf8");
  const script = page.match(/<script src="(\.\/vendor\/nunjucks\.min\.js)"><\/script>/);
  assert.ok(script, "The page must load the Nunjucks bundle from its own site");
  const bundle = readFileSync(new URL(script[1], root), "utf8");
  runInNewContext(bundle, preview, { filename: "nunjucks.min.js", timeout: 1000 });
  const nunjucks = preview.window.nunjucks ?? preview.nunjucks;
  const template = preview.convertJinja2ToNunjucks("{% for section in sections[:4] %}<p>{{ section }}</p>{% endfor %}");
  assert.equal(nunjucks.renderString(template, { sections: ["本文", "まとめ"] }), "<p>本文</p><p>まとめ</p>");
});
