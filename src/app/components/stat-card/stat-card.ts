import { booleanAttribute, ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Icon, IconName } from '@app/components/icon/icon';

/** One important number with its name and icon. `strong` is for the most important one on the page. */
@Component({
  selector: 'app-stat-card',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'shadow-soft flex items-center gap-4 rounded-3xl p-5',
    '[class]': "strong() ? 'brand-surface' : 'bg-surface'",
  },
  templateUrl: './stat-card.html',
})
export class StatCard {
  readonly label = input.required<string>();
  readonly value = input.required<string | number | null>();
  readonly icon = input.required<IconName>();
  readonly strong = input(false, { transform: booleanAttribute });
}
