import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Modal } from '@app/components/modal/modal';
import { ConfirmService } from '@app/services/confirm.service';

@Component({
  selector: 'app-confirm-dialog',
  imports: [Modal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './confirm-dialog.html',
})
export class ConfirmDialog {
  protected readonly service = inject(ConfirmService);
}
