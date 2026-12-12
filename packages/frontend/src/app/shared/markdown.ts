/**
 * Markdown for the free-text parts of a recipe: description, steps and notes.
 *
 * Free of Angular so the rules can be tested directly. What is stored is always
 * the text as typed; both functions here are for display only.
 *
 * The output of `renderMarkdown` is NOT safe to trust on its own. It must reach
 * the page through Angular's `[innerHTML]` sanitizer (see `MarkdownComponent`),
 * never through `bypassSecurityTrustHtml`: a shared recipe is read by every
 * household, so its text is somebody else's input.
 */
import { Marked, type Token, type Tokens } from "marked";

const marked = new Marked({
  gfm: true,
  // A single newline in a textarea is meant as a line break. Standard markdown
  // would run the two lines together.
  breaks: true,
  // In a tokenizer, `undefined` means "this is not one", `false` means "use
  // the built-in rule".
  tokenizer: {
    // "~" is "about" or a range in a recipe: "8~10 min, then 10~12 min" would
    // strike out its middle. Only "~~" is strikethrough.
    del: (src) => (src.startsWith("~~") ? false : undefined),
    // Indented text is somebody lining things up, not a code sample.
    code: () => undefined,
    // "[note]: use cold butter" is a link definition, which renders as nothing
    // at all. Losing a cook's words is worse than not having reference links.
    def: () => undefined,
  },
  renderer: {
    // Shown as typed rather than interpreted.
    html: ({ text }) => escapeHtml(text),
    // An image URL in a shared recipe would report every reader to its host.
    image: ({ text }) => escapeHtml(text),
    link({ href, tokens }) {
      const label = this.parser.parseInline(tokens);
      if (!/^(https?:|mailto:)/i.test(href)) return label;
      return `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    },
    // Always below the page's own h1-h3, so the outline stays truthful.
    heading({ depth, tokens }) {
      const level = Math.min(depth + 3, 6);
      return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>\n`;
    },
    // The sanitizer drops <input>, which would lose whether it was ticked.
    checkbox: ({ checked }) => (checked ? "☑ " : "☐ "),
  },
});

export function renderMarkdown(source: string): string {
  return marked.parse(source, { async: false });
}

/**
 * The words alone, on one line, for a preview too small or too clickable to
 * hold real formatting and links.
 */
export function markdownToText(source: string): string {
  return textOf(marked.lexer(source)).replace(/\s+/g, " ").trim();
}

function textOf(tokens: readonly Token[]): string {
  return tokens
    .map((token) => {
      switch (token.type) {
        case "br":
        case "space":
        case "hr":
          return " ";
        case "checkbox":
          return (token as Tokens.Checkbox).checked ? "☑ " : "☐ ";
        case "list":
          return (token as Tokens.List).items.map((item) => `${textOf(item.tokens)} `).join("");
        case "table": {
          const table = token as Tokens.Table;
          return [table.header, ...table.rows]
            .flat()
            .map((cell) => `${textOf(cell.tokens)} `)
            .join("");
        }
        case "paragraph":
        case "heading":
        case "blockquote":
          return `${textOf(token.tokens ?? [])} `;
        default:
          if ("tokens" in token && token.tokens) return textOf(token.tokens);
          return "text" in token ? String(token.text) : "";
      }
    })
    .join("");
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
