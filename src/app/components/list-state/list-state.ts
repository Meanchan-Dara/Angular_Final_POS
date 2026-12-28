import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Icon } from '@app/components/icon/icon';

/** What to show in place of the rows: an error, "loading", or an empty list. */
@Component({
  selector: 'app-list-state',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './list-state.html',
})
export class ListState {
  readonly error = input('');
  readonly loading = input(false);
  readonly empty = input(false);
  readonly emptyText = input('មិនមានទិន្នន័យ');
  readonly retry = output<void>();
}
