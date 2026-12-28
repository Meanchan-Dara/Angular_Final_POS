import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Modal } from '@app/components/modal/modal';
import { ManagedUser } from '@app/models';
import { UserService } from '@app/services/api/user.service';
import { ToastService } from '@app/services/toast.service';
import { errorMessage } from '@app/utils/error-message';

@Component({
  selector: 'app-reset-password',
  imports: [FormsModule, Modal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './reset-password.html',
})
export class ResetPassword {
  private readonly userService = inject(UserService);
  private readonly toast = inject(ToastService);

  readonly user = input.required<ManagedUser>();
  readonly closed = output<void>();

  protected readonly password = signal('');
  protected readonly saving = signal(false);
  protected readonly error = signal('');

  protected save(): void {
    if (this.saving()) return;
    this.saving.set(true);
    this.userService.resetPassword(this.user().id, this.password()).subscribe({
      next: () => {
        this.toast.success(`បានកំណត់ពាក្យសម្ងាត់ថ្មីឱ្យ «${this.user().userName}»`);
        this.closed.emit();
      },
      error: (e) => {
        this.error.set(errorMessage(e));
        this.saving.set(false);
      },
    });
  }
}
