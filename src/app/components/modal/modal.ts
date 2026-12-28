import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  input,
  output,
  viewChild,
} from '@angular/core';
import { Icon } from '@app/components/icon/icon';

/**
 * A window above the page. Put it inside an @if: it opens when it is created.
 * It uses <dialog>, so the browser keeps the focus inside and Esc works.
 */
@Component({
  selector: 'app-modal',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './modal.html',
})
export class Modal {
  readonly heading = input.required<string>();
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  /** True while saving, so the window cannot be closed before the answer comes. */
  readonly locked = input(false);
  readonly closed = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  protected onCancel(event: Event): void {
    // A cancelled file picker inside the window sends the same event
    if (event.target !== this.dialog().nativeElement) return;
    event.preventDefault();
    if (!this.locked()) this.closed.emit();
  }

  /** The browser closes the dialog itself when Esc is pressed twice quickly. */
  protected onClose(): void {
    if (this.locked()) this.dialog().nativeElement.showModal();
    else this.closed.emit();
  }
}
