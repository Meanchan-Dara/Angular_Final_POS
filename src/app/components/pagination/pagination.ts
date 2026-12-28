import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Icon } from '@app/components/icon/icon';
import { PagedList } from '@app/utils/paged-list';

@Component({
  selector: 'app-pagination',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagination.html',
})
export class Pagination {
  readonly list = input.required<PagedList<unknown>>();
}
