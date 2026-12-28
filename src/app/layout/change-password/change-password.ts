import { ChangeDetectionStrategy, Component, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Modal } from '@app/components/modal/modal';
import { AuthService } from '@app/services/auth.service';
import { ToastService } from '@app/services/toast.service';
import { errorMessage } from '@app/utils/error-message';

@Component({
  selector: 'app-change-password',
  imports: [FormsModule, Modal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './change-password.html',
})
export class ChangePassword {
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly closed = output<void>();

  protected readonly current = signal('');
  protected readonly next = signal('');
  protected readonly again = signal('');
  protected readonly saving = signal(false);
  protected readonly error = signal('');

  protected save(): void {
    if (this.saving()) return;
    if (this.next() !== this.again()) {
      this.error.set('ពាក្យសម្ងាត់ថ្មីទាំងពីរមិនដូចគ្នាទេ។');
      return;
    }

    this.saving.set(true);
    this.error.set('');
    this.auth.changePassword(this.current(), this.next()).subscribe({
      next: () => {
        this.toast.success('បានប្តូរពាក្យសម្ងាត់');
        this.closed.emit();
      },
      error: (e) => {
        this.error.set(errorMessage(e));
        this.saving.set(false);
      },
    });
  }
}
