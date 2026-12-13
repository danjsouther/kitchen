import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { markdownToText, renderMarkdown } from "./markdown.ts";

describe("renderMarkdown", () => {
  const cases: Array<[name: string, source: string, html: string]> = [
    ["formats bold", "**Sear** it", "<p><strong>Sear</strong> it</p>"],
    ["keeps single line breaks", "one\ntwo", "<p>one<br>two</p>"],
    ["splits paragraphs on a blank line", "one\n\ntwo", "<p>one</p>\n<p>two</p>"],
    ["renders lists", "- a\n- b", "<ul>\n<li>a</li>\n<li>b</li>\n</ul>"],
    ["strikes double tildes", "~~butter~~ oil", "<p><del>butter</del> oil</p>"],
    [
      "strikes double tildes beside single ones",
      "~~8~10 min~~ then 10~12 min",
      "<p><del>8~10 min</del> then 10~12 min</p>",
    ],
    [
      "leaves single tildes as typed",
      "Bake 8~10 min, then 10~12 min",
      "<p>Bake 8~10 min, then 10~12 min</p>",
    ],
    ["leaves ~word~ as typed", "~about~ 5", "<p>~about~ 5</p>"],
    ["does not turn indented text into code", "    1 cup", "<p>    1 cup</p>"],
    ["does not turn indentation after a paragraph into code", "a\n\n    b", "<p>a</p>\n<p>    b</p>"],
    ["leaves arithmetic alone", "2 * 3 * 4", "<p>2 * 3 * 4</p>"],
    ["keeps headings below the page's own", "# Tips", "<h4>Tips</h4>"],
    ["shows inline HTML as text", "a <b>big</b> bowl", "<p>a &lt;b&gt;big&lt;/b&gt; bowl</p>"],
    ["reduces an image to its alt text", "![pie](https://t.example/p.gif)", "<p>pie</p>"],
    ["drops a javascript: link, keeping its label", "[x](javascript:alert(1))", "<p>x</p>"],
    [
      "opens links in a new tab",
      "[site](https://a.example/?a=1&b=2)",
      '<p><a href="https://a.example/?a=1&amp;b=2" target="_blank" rel="noopener noreferrer">site</a></p>',
    ],
    ["keeps a line shaped like a link definition", "[note]: use-cold-butter", "<p>[note]: use-cold-butter</p>"],
    ["returns nothing for nothing", "", ""],
  ];

  for (const [name, source, html] of cases) {
    it(name, () => assert.equal(renderMarkdown(source).trim(), html));
  }

  it("never emits a tag from block HTML", () => {
    const html = renderMarkdown("<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>");
    assert.doesNotMatch(html, /<(script|img)/);
  });

  it("escapes an attribute breakout in a link", () => {
    const html = renderMarkdown('[x](<https://a.example/"onmouseover="alert(1)>)');
    assert.doesNotMatch(html, /"onmouseover/);
  });

  it("keeps whether a task was ticked", () => {
    const html = renderMarkdown("- [x] soak\n- [ ] rinse");
    assert.match(html, /☑\s*soak/);
    assert.match(html, /☐\s*rinse/);
    assert.doesNotMatch(html, /<input/);
  });
});

describe("markdownToText", () => {
  const cases: Array<[name: string, source: string, text: string]> = [
    ["drops formatting", "**Rich** and _slow_ ~~fast~~", "Rich and slow fast"],
    ["keeps link labels only", "See [this](https://a.example)", "See this"],
    ["joins blocks with spaces", "# Pie\nFlaky\n\n- one\n- two", "Pie Flaky one two"],
    ["joins table cells", "| a | b |\n|---|---|\n| c | d |", "a b c d"],
    ["leaves special characters as typed", "Mac & cheese <3", "Mac & cheese <3"],
    ["reduces an image to its alt text", "![pie](https://t.example/p.gif)", "pie"],
    ["keeps a line shaped like a link definition", "[note]: use-cold-butter", "[note]: use-cold-butter"],
  ];

  for (const [name, source, text] of cases) {
    it(name, () => assert.equal(markdownToText(source), text));
  }
});
