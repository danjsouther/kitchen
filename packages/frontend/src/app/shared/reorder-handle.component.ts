import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  input,
  output,
  viewChild,
} from "@angular/core";
import { LiveAnnouncer } from "@angular/cdk/a11y";
import { CdkDragHandle } from "@angular/cdk/drag-drop";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { MatTooltipModule } from "@angular/material/tooltip";

/**
 * The grip on a reorderable row: drag it, or focus it and press the arrow keys.
 *
 * Goes inside a `cdkDrag` row. Only the grip starts a drag, because the rows
 * are full of text boxes where a drag has to go on selecting text.
 *
 * The rows must be tracked by a stable key, not `$index`: this has to travel
 * with its row for focus to stay on the thing being moved.
 */
@Component({
  selector: "app-reorder-handle",
  imports: [CdkDragHandle, MatButtonModule, MatIconModule, MatTooltipModule],
  template: `
    <button
      #grip
      mat-icon-button
      type="button"
      cdkDragHandle
      [cdkDragHandleDisabled]="count() < 2"
      [disabled]="count() < 2"
      [attr.aria-label]="'Move ' + label() + '. Use the up and down arrow keys.'"
      matTooltip="Drag, or use the arrow keys"
      (keydown.arrowup)="step($event, -1)"
      (keydown.arrowdown)="step($event, 1)"
    >
      <mat-icon>drag_indicator</mat-icon>
    </button>
  `,
  styles: `
    button { cursor: grab; color: var(--mat-sys-on-surface-variant); }
    button:active { cursor: grabbing; }
  `,
})
export class ReorderHandleComponent {
  private readonly announcer = inject(LiveAnnouncer);
  private readonly injector = inject(Injector);

  /** What the row is, for screen readers: "step 2", "plain flour". */
  readonly label = input.required<string>();
  readonly index = input.required<number>();
  readonly count = input.required<number>();

  /** The index the row should move to. */
  readonly moved = output<number>();

  private readonly grip = viewChild.required("grip", { read: ElementRef<HTMLElement> });

  step(event: Event, by: number): void {
    // Otherwise the page scrolls as well.
    event.preventDefault();
    const to = this.index() + by;
    if (to < 0 || to >= this.count()) return;

    const label = this.label();
    this.moved.emit(to);
    void this.announcer.announce(`Moved ${label} to ${to + 1} of ${this.count()}.`);

    // Moving the row's element drops focus, and the next press needs it.
    afterNextRender(() => this.grip().nativeElement.focus(), { injector: this.injector });
  }
}
