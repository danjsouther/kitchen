import { Component, Pipe, ViewEncapsulation, computed, input } from "@angular/core";
import type { PipeTransform } from "@angular/core";

import { markdownToText, renderMarkdown } from "./markdown";

/**
 * Text written by a cook, shown with its markdown formatting.
 *
 * `[innerHTML]` sanitizes, and that is load-bearing: see `markdown.ts`.
 *
 * Encapsulation is off because scoped styles never match elements that arrive
 * through `innerHTML`; every rule is prefixed with the element name instead.
 */
@Component({
  selector: "app-markdown",
  encapsulation: ViewEncapsulation.None,
  template: `<div [innerHTML]="html()"></div>`,
  styles: `
    app-markdown {
      display: block;
      line-height: 1.5;
      overflow-wrap: anywhere;
    }
    app-markdown > div > * {
      margin: 0 0 0.5rem;
    }
    app-markdown > div > :last-child {
      margin-bottom: 0;
    }
    app-markdown :is(h4, h5, h6) {
      font-size: 0.95rem;
      font-weight: 500;
    }
    app-markdown :is(ul, ol) {
      padding-left: 1.4rem;
    }
    app-markdown a {
      color: var(--mat-sys-primary);
    }
    app-markdown blockquote {
      padding-left: 0.75rem;
      border-left: 3px solid var(--mat-sys-outline-variant);
    }
    app-markdown pre {
      white-space: pre-wrap;
    }
    app-markdown :is(th, td) {
      padding: 0.2rem 0.75rem 0.2rem 0;
      text-align: left;
    }
  `,
})
export class MarkdownComponent {
  readonly text = input.required<string>();
  protected readonly html = computed(() => renderMarkdown(this.text()));
}

/** Markdown reduced to its words, for one- or two-line previews. */
@Pipe({ name: "markdownText" })
export class MarkdownTextPipe implements PipeTransform {
  transform(value: string): string {
    return markdownToText(value);
  }
}
