import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  inject,
  viewChild,
} from '@angular/core';
import { Icon } from '@app/components/icon/icon';
import { ToastService } from '@app/services/toast.service';

@Component({
  selector: 'app-toasts',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './toasts.html',
})
export class Toasts {
  protected readonly service = inject(ToastService);
  private readonly box = viewChild.required<ElementRef<HTMLElement>>('box');

  constructor() {
    effect(() => {
      const hasToasts = this.service.toasts().length > 0;
      const box = this.box().nativeElement;
      // A popover opened last is on top, so open it again to be above a <dialog>
      if (box.matches(':popover-open')) box.hidePopover();
      if (hasToasts) box.showPopover();
    });
  }
}
