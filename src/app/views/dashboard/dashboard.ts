import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GroceryBag } from '@app/components/grocery-bag/grocery-bag';
import { Icon } from '@app/components/icon/icon';
import { ListState } from '@app/components/list-state/list-state';
import { SalesChart } from '@app/components/sales-chart/sales-chart';
import { StatCard } from '@app/components/stat-card/stat-card';
import { Dashboard } from '@app/models';
import { UsdPipe } from '@app/pipes/money.pipes';
import { ReportService } from '@app/services/api/report.service';
import { AuthService } from '@app/services/auth.service';
import { errorMessage } from '@app/utils/error-message';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, UsdPipe, GroceryBag, Icon, ListState, SalesChart, StatCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.html',
})
export class DashboardPage {
  private readonly reports = inject(ReportService);

  private readonly auth = inject(AuthService);

  protected readonly userName = computed(() => this.auth.user()?.userName);
  protected readonly data = signal<Dashboard | null>(null);
  protected readonly error = signal('');

  constructor() {
    this.load();
  }

  protected load(): void {
    this.error.set('');
    this.reports.getDashboard().subscribe({
      next: (data) => this.data.set(data),
      error: (e) => this.error.set(errorMessage(e)),
    });
  }
}
