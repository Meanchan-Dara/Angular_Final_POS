import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  FormsModule,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Icon } from '@app/components/icon/icon';
import { ListState } from '@app/components/list-state/list-state';
import { Modal } from '@app/components/modal/modal';
import { Pagination } from '@app/components/pagination/pagination';
import { Contact, ContactKind } from '@app/models';
import { ContactService } from '@app/services/api/contact.service';
import { AuthService } from '@app/services/auth.service';
import { ConfirmService } from '@app/services/confirm.service';
import { ToastService } from '@app/services/toast.service';
import { errorMessage } from '@app/utils/error-message';
import { PagedList } from '@app/utils/paged-list';
import { notBlank, TEL_PATTERN } from '@app/utils/validators';
import { CustomerHistory } from './customer-history/customer-history';

const WORDS: Record<ContactKind, string> = {
  customers: 'អតិថិជន',
  suppliers: 'អ្នកផ្គត់ផ្គង់',
};

/** One page for customers and suppliers. The route says which one, in `data.kind`. */
@Component({
  selector: 'app-contacts',
  imports: [
    DatePipe,
    FormsModule,
    ReactiveFormsModule,
    Icon,
    ListState,
    Modal,
    Pagination,
    CustomerHistory,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './contacts.html',
})
export class Contacts {
  private readonly contacts = inject(ContactService);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);

  private readonly kind: ContactKind = inject(ActivatedRoute).snapshot.data['kind'];
  protected readonly word = WORDS[this.kind];
  protected readonly hasHistory = this.kind === 'customers';
  protected readonly canDelete = inject(AuthService).canManage;

  protected readonly search = signal('');
  protected readonly isActive = signal('');
  protected readonly list = new PagedList<Contact>((page) =>
    this.contacts.getAll(this.kind, { search: this.search(), isActive: this.isActive(), page }),
  );

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [notBlank, Validators.maxLength(150)]],
    tel: ['', Validators.pattern(TEL_PATTERN)],
    isActive: [true],
  });
  protected readonly historyOf = signal<Contact | null>(null);
  protected readonly formOpen = signal(false);
  protected readonly editing = signal<Contact | null>(null); // null = a new one
  protected readonly saving = signal(false);
  protected readonly formError = signal('');

  protected open(contact: Contact | null): void {
    this.editing.set(contact);
    this.formError.set('');
    this.form.reset(
      contact
        ? { name: contact.name, tel: contact.tel ?? '', isActive: contact.isActive }
        : undefined,
    );
    this.formOpen.set(true);
  }

  protected save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving()) return;

    const value = this.form.getRawValue();
    const request = { ...value, name: value.name.trim(), tel: value.tel.trim() || null };
    const editing = this.editing();

    this.saving.set(true);
    (editing
      ? this.contacts.update(this.kind, editing.id, request)
      : this.contacts.create(this.kind, request)
    ).subscribe({
      next: () => {
        this.saving.set(false);
        this.formOpen.set(false);
        this.toast.success(`បានរក្សាទុក${this.word}`);
        this.list.reload();
      },
      error: (e) => {
        this.saving.set(false);
        this.formError.set(errorMessage(e));
      },
    });
  }

  protected async remove(contact: Contact): Promise<void> {
    const yes = await this.confirm.ask({
      title: `លុប${this.word}`,
      message: `លុប «${contact.name}» មែនទេ? សកម្មភាពនេះមិនអាចត្រឡប់វិញបានទេ។`,
      confirmLabel: 'លុប',
    });
    if (!yes) return;

    this.contacts.delete(this.kind, contact.id).subscribe({
      next: () => {
        this.toast.success(`បានលុប «${contact.name}»`);
        this.list.reload();
      },
      error: (e) => this.toast.error(errorMessage(e)),
    });
  }
}
