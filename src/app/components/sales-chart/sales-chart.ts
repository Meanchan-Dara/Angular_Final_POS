import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { DailySales } from '@app/models';
import { UsdPipe } from '@app/pipes/money.pipes';

/** One bar per day. The height is the revenue; point at a bar to see the numbers. */
@Component({
  selector: 'app-sales-chart',
  imports: [DatePipe, UsdPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sales-chart.html',
})
export class SalesChart {
  readonly days = input.required<DailySales[]>();

  protected readonly active = signal<number | null>(null);

  /** The top of the axis: a round number at or above the best day. */
  protected readonly max = computed(() => {
    const best = Math.max(0, ...this.days().map((d) => d.revenue));
    if (best === 0) return 1;
    const step = 10 ** Math.floor(Math.log10(best));
    return [1, 2, 2.5, 5, 10].map((n) => n * step).find((n) => n >= best) ?? best;
  });
  protected readonly ticks = computed(() => [1, 0.5, 0].map((part) => this.max() * part));

  /** With many days, only some dates fit under the bars. */
  protected readonly labelEvery = computed(() => Math.ceil(this.days().length / 7));

  protected readonly activeDay = computed(() => {
    const index = this.active();
    return index === null ? null : (this.days()[index] ?? null);
  });
  /** The middle of the bar in %, kept away from the edges so the box stays inside. */
  protected readonly tipLeft = computed(() => {
    const middle = (((this.active() ?? 0) + 0.5) / this.days().length) * 100;
    return Math.min(85, Math.max(15, middle));
  });

  protected axisLabel(value: number): string {
    return '$' + value.toLocaleString('en-US', { maximumFractionDigits: 2 });
  }
}
