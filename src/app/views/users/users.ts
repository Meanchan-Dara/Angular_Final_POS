import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Icon } from '@app/components/icon/icon';
import { ListState } from '@app/components/list-state/list-state';
import { Pagination } from '@app/components/pagination/pagination';
import { ROLE_LABELS } from '@app/constants/labels';
import { ManagedUser, Role } from '@app/models';
import { UserService } from '@app/services/api/user.service';
import { AuthService } from '@app/services/auth.service';
import { ConfirmService } from '@app/services/confirm.service';
import { ToastService } from '@app/services/toast.service';
import { errorMessage } from '@app/utils/error-message';
import { PagedList } from '@app/utils/paged-list';
import { ResetPassword } from './reset-password/reset-password';
import { UserForm } from './user-form/user-form';

/** Accounts. Only an Admin can open this page. */
@Component({
  selector: 'app-users',
  imports: [DatePipe, FormsModule, Icon, ListState, Pagination, UserForm, ResetPassword],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './users.html',
})
export class Users {
  private readonly userService = inject(UserService);
  private readonly auth = inject(AuthService);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);

  protected readonly me = this.auth.user;
  protected readonly roles: Role[] = ['Admin', 'Manager', 'Cashier'];
  protected readonly roleLabels = ROLE_LABELS;

  protected readonly search = signal('');
  protected readonly role = signal('');
  protected readonly isActive = signal('');
  protected readonly list = new PagedList<ManagedUser>((page) =>
    this.userService.getAll({
      search: this.search(),
      role: this.role(),
      isActive: this.isActive(),
      page,
    }),
  );

  protected readonly formOpen = signal(false);
  protected readonly editing = signal<ManagedUser | null>(null);
  protected readonly resetting = signal<ManagedUser | null>(null);

  protected open(user: ManagedUser | null): void {
    this.editing.set(user);
    this.formOpen.set(true);
  }

  protected saved(): void {
    this.formOpen.set(false);
    this.toast.success('បានរក្សាទុកអ្នកប្រើប្រាស់');
    this.list.reload();
    // The menu shows my own name and role
    if (this.editing()?.id === this.me()?.id)
      this.auth.refreshUser().subscribe({ error: () => {} });
  }

  protected async remove(user: ManagedUser): Promise<void> {
    const yes = await this.confirm.ask({
      title: 'លុបអ្នកប្រើប្រាស់',
      message: `លុបគណនី «${user.userName}» មែនទេ? សកម្មភាពនេះមិនអាចត្រឡប់វិញបានទេ។`,
      confirmLabel: 'លុប',
    });
    if (!yes) return;

    this.userService.delete(user.id).subscribe({
      next: () => {
        this.toast.success(`បានលុប «${user.userName}»`);
        this.list.reload();
      },
      error: (e) => this.toast.error(errorMessage(e)),
    });
  }
}
