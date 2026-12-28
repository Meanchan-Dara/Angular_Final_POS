import { Observable, forkJoin, map, of, switchMap } from 'rxjs';
import { Paged } from '@app/models';

/**
 * One page of a list, oldest first, from an API that only sends the newest first.
 * It counts from the end of the list, so the order is right on every page and not only inside one page.
 */
export function oldestFirst<T>(
  fetch: (page: number, pageSize: number) => Observable<Paged<T>>,
  page: number,
  pageSize = 20,
): Observable<Paged<T>> {
  return fetch(1, pageSize).pipe(
    switchMap((first) => {
      // The rows we want are at start..end (without end) in the newest-first list
      const end = first.totalItems - (page - 1) * pageSize;
      const start = Math.max(end - pageSize, 0);
      if (end <= 0) return of({ ...first, page, items: [] });

      // They can lie across two pages of the API
      const from = Math.floor(start / pageSize) + 1;
      const to = Math.floor((end - 1) / pageSize) + 1;
      const load = (n: number) => (n === 1 ? of(first) : fetch(n, pageSize));
      const skipped = (from - 1) * pageSize;

      const needed: Observable<Paged<T>>[] = from === to ? [load(from)] : [load(from), load(to)];

      return forkJoin(needed).pipe(
        map((parts) => ({
          ...first,
          page,
          items: parts
            .flatMap((part) => part.items)
            .slice(start - skipped, end - skipped)
            .reverse(),
        })),
      );
    }),
  );
}
