import { signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  EMPTY,
  Observable,
  Subject,
  catchError,
  debounceTime,
  finalize,
  merge,
  switchMap,
} from 'rxjs';
import { Paged } from '@app/models';
import { errorMessage } from './error-message';

/**
 * The state of a list with pages: rows, page number, loading and error.
 * Create it in a field of a component. `fetch` reads the filters of the component each time it runs.
 */
export class PagedList<T> {
  readonly items = signal<T[]>([]);
  readonly page = signal(1);
  readonly totalPages = signal(0);
  readonly totalItems = signal(0);
  readonly loading = signal(true);
  readonly error = signal('');

  private readonly now = new Subject<void>();
  private readonly later = new Subject<void>();

  constructor(fetch: (page: number) => Observable<Paged<T>>) {
    merge(this.now, this.later.pipe(debounceTime(300)))
      .pipe(
        // switchMap drops the old request, so a slow answer never replaces a newer one
        switchMap(() => {
          this.loading.set(true);
          return fetch(this.page()).pipe(
            catchError((error) => {
              this.error.set(errorMessage(error));
              return EMPTY;
            }),
            finalize(() => this.loading.set(false)),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((result) => {
        // The last row of the last page was deleted: show the page before it
        if (result.items.length === 0 && result.totalPages > 0 && this.page() > result.totalPages) {
          this.goTo(result.totalPages);
          return;
        }
        this.error.set('');
        this.items.set(result.items);
        this.totalPages.set(result.totalPages);
        this.totalItems.set(result.totalItems);
      });

    this.now.next();
  }

  /** The same page again, after a change. */
  reload(): void {
    this.now.next();
  }

  /** Back to page 1, after a filter changed. */
  search(): void {
    this.goTo(1);
  }

  /** Like search(), but waits until the user stops typing. */
  searchLater(): void {
    this.page.set(1);
    this.later.next();
  }

  goTo(page: number): void {
    this.page.set(page);
    this.now.next();
  }
}
