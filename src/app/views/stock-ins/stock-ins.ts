import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Icon } from '@app/components/icon/icon';
import { ListState } from '@app/components/list-state/list-state';
import { Modal } from '@app/components/modal/modal';
import { Pagination } from '@app/components/pagination/pagination';
import { Contact, StockIn, StockInDetail } from '@app/models';
import { UsdPipe } from '@app/pipes/money.pipes';
import { ContactService } from '@app/services/api/contact.service';
import { StockInService } from '@app/services/api/stock-in.service';
import { AuthService } from '@app/services/auth.service';
import { ConfirmService } from '@app/services/confirm.service';
import { ToastService } from '@app/services/toast.service';
import { errorMessage } from '@app/utils/error-message';
import { oldestFirst } from '@app/utils/oldest-first';
import { PagedList } from '@app/utils/paged-list';
import { StockInForm } from './stock-in-form/stock-in-form';

/** Deliveries from suppliers. This is the only way to add stock. */
@Component({
  selector: 'app-stock-ins',
  imports: [DatePipe, FormsModule, UsdPipe, Icon, ListState, Modal, Pagination, StockInForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './stock-ins.html',
})
export class StockIns {
  private readonly stockInService = inject(StockInService);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);

  protected readonly canDelete = inject(AuthService).isAdmin;

  protected readonly suppliers = signal<Contact[]>([]);
  protected readonly supplierId = signal('');
  protected readonly from = signal('');
  protected readonly to = signal('');
  protected readonly list = new PagedList<StockIn>((page) =>
    oldestFirst(
      (apiPage, pageSize) =>
        this.stockInService.getAll({
          supplierId: this.supplierId(),
          from: this.from(),
          to: this.to(),
          page: apiPage,
          pageSize,
        }),
      page,
    ),
  );

  protected readonly selected = signal<StockInDetail | null>(null);
  protected readonly formOpen = signal(false);

  constructor() {
    inject(ContactService)
      .getAll('suppliers', { pageSize: 100 })
      .subscribe({
        next: (result) => this.suppliers.set(result.items),
        error: (e) => this.toast.error(errorMessage(e)),
      });
  }

  protected open(stockIn: StockIn): void {
    this.stockInService.getById(stockIn.id).subscribe({
      next: (detail) => this.selected.set(detail),
      error: (e) => this.toast.error(errorMessage(e)),
    });
  }

  protected saved(): void {
    this.formOpen.set(false);
    this.toast.success('បានបញ្ចូលស្តុក');
    // The new row is the last one. A page after the end makes the list show its real last page.
    this.list.goTo(this.list.totalPages() + 1);
  }

  protected async remove(stockIn: StockIn): Promise<void> {
    const yes = await this.confirm.ask({
      title: 'លុបការបញ្ចូលស្តុក',
      message: `លុបការបញ្ចូលស្តុកលេខ ${stockIn.id} ពី «${stockIn.supplierName}» មែនទេ? ចំនួនទំនិញនឹងត្រូវដកចេញពីស្តុកវិញ។`,
      confirmLabel: 'លុប',
    });
    if (!yes) return;

    this.stockInService.delete(stockIn.id).subscribe({
      next: () => {
        this.toast.success('បានលុប ហើយដកចំនួនចេញពីស្តុក');
        this.list.reload();
      },
      error: (e) => this.toast.error(errorMessage(e)),
    });
  }
}
