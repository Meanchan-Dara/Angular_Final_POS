import { firstValueFrom, of } from 'rxjs';
import { oldestFirst } from './oldest-first';

/** An API with the rows 1..total that sends the newest first. */
function api(total: number) {
  const rows = Array.from({ length: total }, (_, i) => total - i);
  return (page: number, pageSize: number) =>
    of({
      items: rows.slice((page - 1) * pageSize, page * pageSize),
      page,
      pageSize,
      totalItems: total,
      totalPages: Math.ceil(total / pageSize),
    });
}

describe('oldestFirst', () => {
  it.each([0, 1, 3, 19, 20, 21, 40, 45])('keeps the order over all pages of %i rows', async (n) => {
    const seen: number[] = [];
    for (let page = 1; page <= Math.ceil(n / 20); page++) {
      const result = await firstValueFrom(oldestFirst(api(n), page));
      expect(result.page).toBe(page);
      expect(result.items.length).toBe(Math.min(20, n - (page - 1) * 20));
      seen.push(...result.items);
    }
    expect(seen).toEqual(Array.from({ length: n }, (_, i) => i + 1));
  });

  it('returns no rows after the last page', async () => {
    const result = await firstValueFrom(oldestFirst(api(20), 2));
    expect(result.items).toEqual([]);
    expect(result.totalPages).toBe(1);
  });
});
