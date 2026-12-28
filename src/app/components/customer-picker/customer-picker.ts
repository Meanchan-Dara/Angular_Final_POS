import { ChangeDetectionStrategy, Component, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Icon } from '@app/components/icon/icon';
import { ListState } from '@app/components/list-state/list-state';
import { Modal } from '@app/components/modal/modal';
import { Contact } from '@app/models';
import { ContactService } from '@app/services/api/contact.service';
import { errorMessage } from '@app/utils/error-message';
import { PagedList } from '@app/utils/paged-list';
import { TEL_PATTERN } from '@app/utils/validators';

/** Choose a customer for the sale, or add a new one without leaving the sale. */
@Component({
  selector: 'app-customer-picker',
  imports: [FormsModule, Modal, Icon, ListState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './customer-picker.html',
})
export class CustomerPicker {
  private readonly contacts = inject(ContactService);

  readonly picked = output<Contact>();
  readonly closed = output<void>();

  protected readonly telPattern = TEL_PATTERN;
  protected readonly search = signal('');
  protected readonly list = new PagedList<Contact>((page) =>
    this.contacts.getAll('customers', { search: this.search(), isActive: true, page, pageSize: 8 }),
  );

  protected readonly adding = signal(false);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly name = signal('');
  protected readonly tel = signal('');

  /** Starts the form with what was typed in the search box: a phone number or a name. */
  protected startAdding(): void {
    const text = this.search().trim();
    const isTel = /^[+0-9 ]+$/.test(text);
    this.name.set(isTel ? '' : text);
    this.tel.set(isTel ? text : '');
    this.error.set('');
    this.adding.set(true);
  }

  protected save(): void {
    if (this.saving()) return;
    this.saving.set(true);
    this.contacts
      .create('customers', {
        name: this.name().trim(),
        tel: this.tel().trim() || null,
        isActive: true,
      })
      .subscribe({
        next: (customer) => this.picked.emit(customer),
        error: (e) => {
          this.error.set(errorMessage(e));
          this.saving.set(false);
        },
      });
  }
}
