import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { Modal } from '@app/components/modal/modal';
import { GENDER_LABELS, ROLE_LABELS } from '@app/constants/labels';
import { Gender, ManagedUser, Role } from '@app/models';
import { UserService } from '@app/services/api/user.service';
import { errorMessage } from '@app/utils/error-message';
import { notBlank } from '@app/utils/validators';

/** A new user has one role and a password. An existing user can have several roles. */
@Component({
  selector: 'app-user-form',
  imports: [ReactiveFormsModule, Modal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-form.html',
})
export class UserForm implements OnInit {
  private readonly userService = inject(UserService);

  readonly user = input.required<ManagedUser | null>(); // null = a new user
  readonly isMe = input(false);
  readonly saved = output<void>();
  readonly closed = output<void>();

  protected readonly roles: Role[] = ['Admin', 'Manager', 'Cashier'];
  protected readonly genders: Gender[] = ['Male', 'Female', 'Other'];
  protected readonly roleLabels = ROLE_LABELS;
  protected readonly genderLabels = GENDER_LABELS;

  protected readonly form = inject(NonNullableFormBuilder).group({
    userName: ['', [notBlank, Validators.minLength(3), Validators.maxLength(50)]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(100)]],
    email: ['', [Validators.email, Validators.maxLength(150)]],
    gender: ['' as Gender | ''],
    isActive: [true],
  });
  protected readonly selectedRoles = signal<Role[]>(['Cashier']);
  protected readonly saving = signal(false);
  protected readonly error = signal('');

  ngOnInit(): void {
    const user = this.user();
    if (!user) return;
    this.form.controls.password.disable(); // changed with "reset password", not here
    this.form.patchValue({ ...user, email: user.email ?? '', gender: user.gender ?? '' });
    this.selectedRoles.set(user.roles);
  }

  protected toggleRole(role: Role): void {
    if (!this.user()) {
      this.selectedRoles.set([role]);
      return;
    }
    this.selectedRoles.update((list) =>
      list.includes(role) ? list.filter((r) => r !== role) : [...list, role],
    );
  }

  protected save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.selectedRoles().length === 0 || this.saving()) return;

    const { password, isActive, ...value } = this.form.getRawValue();
    const account = {
      userName: value.userName.trim(),
      email: value.email.trim() || null,
      gender: value.gender || null,
    };
    const user = this.user();
    const request: Observable<unknown> = user
      ? this.userService.update(user.id, { ...account, isActive, roles: this.selectedRoles() })
      : this.userService.create({ ...account, password, role: this.selectedRoles()[0] });

    this.saving.set(true);
    this.error.set('');
    request.subscribe({
      next: () => this.saved.emit(),
      error: (e) => {
        this.error.set(errorMessage(e));
        this.saving.set(false);
      },
    });
  }
}
