import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Icon } from '@app/components/icon/icon';
import { ListState } from '@app/components/list-state/list-state';
import { Modal } from '@app/components/modal/modal';
import { Pagination } from '@app/components/pagination/pagination';
import { Receipt } from '@app/components/receipt/receipt';
import { STATUS_LABELS } from '@app/constants/labels';
import { Sale, SaleDetail } from '@app/models';
import { UsdPipe } from '@app/pipes/money.pipes';
import { SaleService } from '@app/services/api/sale.service';
import { AuthService } from '@app/services/auth.service';
import { ConfirmService } from '@app/services/confirm.service';
import { ToastService } from '@app/services/toast.service';
import { errorMessage } from '@app/utils/error-message';
import { PagedList } from '@app/utils/paged-list';

/** Old invoices. The backend shows a Cashier only their own. */
@Component({
  selector: 'app-sales',
  imports: [DatePipe, FormsModule, UsdPipe, Icon, ListState, Modal, Pagination, Receipt],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sales.html',
})
export class Sales {
  private readonly saleService = inject(SaleService);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);

  protected readonly canCancel = inject(AuthService).canManage;
  protected readonly statusLabels = STATUS_LABELS;

  protected readonly invoiceNo = signal('');
  protected readonly status = signal('');
  protected readonly from = signal('');
  protected readonly to = signal('');
  protected readonly list = new PagedList<Sale>((page) =>
    this.saleService.getAll({
      invoiceNo: this.invoiceNo(),
      status: this.status(),
      from: this.from(),
      to: this.to(),
      page,
    }),
  );

  protected readonly rate = signal(0);
  protected readonly selected = signal<SaleDetail | null>(null);
  protected readonly cancelling = signal(false);

  constructor() {
    this.saleService.getExchangeRate().subscribe({
      next: (r) => this.rate.set(r.khrPerUsd),
      error: (e) => this.toast.error(errorMessage(e)),
    });
  }

  protected open(sale: Sale): void {
    this.saleService.getById(sale.id).subscribe({
      next: (detail) => this.selected.set(detail),
      error: (e) => this.toast.error(errorMessage(e)),
    });
  }

  protected async cancel(sale: SaleDetail): Promise<void> {
    const yes = await this.confirm.ask({
      title: 'លុបចោលវិក្កយបត្រ',
      message: `លុបចោល ${sale.invoiceNo} មែនទេ? ទំនិញនឹងត្រឡប់ចូលស្តុកវិញ ហើយសកម្មភាពនេះមិនអាចត្រឡប់វិញបានទេ។`,
      confirmLabel: 'លុបចោលវិក្កយបត្រ',
    });
    if (!yes) return;

    this.cancelling.set(true);
    this.saleService.cancel(sale.id).subscribe({
      next: (detail) => {
        this.cancelling.set(false);
        this.selected.set(detail);
        this.toast.success(`បានលុបចោល ${sale.invoiceNo}`);
        this.list.reload();
      },
      error: (e) => {
        this.cancelling.set(false);
        this.toast.error(errorMessage(e));
      },
    });
  }
}
