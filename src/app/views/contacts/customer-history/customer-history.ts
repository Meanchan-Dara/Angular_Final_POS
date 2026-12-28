import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Injector,
  OnInit,
  inject,
  input,
  output,
  runInInjectionContext,
  signal,
} from '@angular/core';
import { forkJoin } from 'rxjs';
import { Icon } from '@app/components/icon/icon';
import { ListState } from '@app/components/list-state/list-state';
import { Modal } from '@app/components/modal/modal';
import { Pagination } from '@app/components/pagination/pagination';
import { Receipt } from '@app/components/receipt/receipt';
import { STATUS_LABELS } from '@app/constants/labels';
import { Contact, Sale, SaleDetail } from '@app/models';
import { UsdPipe } from '@app/pipes/money.pipes';
import { SaleService } from '@app/services/api/sale.service';
import { AuthService } from '@app/services/auth.service';
import { ToastService } from '@app/services/toast.service';
import { errorMessage } from '@app/utils/error-message';
import { PagedList } from '@app/utils/paged-list';

/** The invoices of one customer, newest first. Choosing one shows its receipt in the same window. */
@Component({
  selector: 'app-customer-history',
  imports: [DatePipe, UsdPipe, Icon, ListState, Modal, Pagination, Receipt],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './customer-history.html',
})
export class CustomerHistory implements OnInit {
  private readonly sales = inject(SaleService);
  private readonly toast = inject(ToastService);
  private readonly injector = inject(Injector);

  readonly customer = input.required<Contact>();
  readonly closed = output<void>();

  protected readonly statusLabels = STATUS_LABELS;
  /** The backend shows a Cashier only their own sales. */
  protected readonly seesAllSales = inject(AuthService).canManage;

  protected list!: PagedList<Sale>;
  protected readonly opening = signal(false);
  protected readonly receipt = signal<{ sale: SaleDetail; rate: number } | null>(null);

  // The list loads as soon as it is created, and `customer` has no value before ngOnInit
  ngOnInit(): void {
    this.list = runInInjectionContext(
      this.injector,
      () =>
        new PagedList<Sale>((page) =>
          this.sales.getAll({ customerId: this.customer().id, page, pageSize: 8 }),
        ),
    );
  }

  protected open(sale: Sale): void {
    if (this.opening()) return;
    this.opening.set(true);
    forkJoin([this.sales.getById(sale.id), this.sales.getExchangeRate()]).subscribe({
      next: ([detail, { khrPerUsd }]) => {
        this.opening.set(false);
        this.receipt.set({ sale: detail, rate: khrPerUsd });
      },
      error: (e) => {
        this.opening.set(false);
        this.toast.error(errorMessage(e));
      },
    });
  }
}
