import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { EMPTY, Subject, catchError, finalize, forkJoin, switchMap } from 'rxjs';
import { ListState } from '@app/components/list-state/list-state';
import { SalesChart } from '@app/components/sales-chart/sales-chart';
import { StatCard } from '@app/components/stat-card/stat-card';
import { PAYMENT_LABELS } from '@app/constants/labels';
import { PaymentReport, SalesReport, TopProduct } from '@app/models';
import { KhrPipe, UsdPipe } from '@app/pipes/money.pipes';
import { ReportService } from '@app/services/api/report.service';
import { daysAgo, firstDayOfMonth, toDateInput } from '@app/utils/dates';
import { errorMessage } from '@app/utils/error-message';

interface ReportData {
  sales: SalesReport;
  topProducts: TopProduct[];
  payments: PaymentReport;
}

@Component({
  selector: 'app-reports',
  imports: [DatePipe, FormsModule, UsdPipe, KhrPipe, ListState, SalesChart, StatCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './reports.html',
})
export class Reports {
  private readonly reports = inject(ReportService);
  private readonly request = new Subject<void>();

  protected readonly paymentLabels = PAYMENT_LABELS;
  protected readonly today = toDateInput(new Date());
  protected readonly ranges = [
    { label: 'ថ្ងៃនេះ', from: this.today },
    { label: '7 ថ្ងៃ', from: daysAgo(6) },
    { label: '30 ថ្ងៃ', from: daysAgo(29) },
    { label: 'ខែនេះ', from: firstDayOfMonth() },
  ];

  protected readonly from = signal(firstDayOfMonth());
  protected readonly to = signal(this.today);
  protected readonly data = signal<ReportData | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal('');

  constructor() {
    this.request
      .pipe(
        switchMap(() => {
          const [from, to] = [this.from(), this.to()];
          this.loading.set(true);
          this.error.set('');
          return forkJoin({
            sales: this.reports.getSales(from, to),
            topProducts: this.reports.getTopProducts(from, to),
            payments: this.reports.getPayments(from, to),
          }).pipe(
            catchError((e) => {
              this.data.set(null); // never show numbers of other dates
              this.error.set(errorMessage(e));
              return EMPTY;
            }),
            finalize(() => this.loading.set(false)),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((data) => this.data.set(data));
    this.load();
  }

  protected load(): void {
    // A date box is empty while the user is still typing
    if (this.from() && this.to()) this.request.next();
  }

  protected setRange(from: string): void {
    this.from.set(from);
    this.to.set(this.today);
    this.load();
  }
}
