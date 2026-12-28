import { HttpParams } from '@angular/common/http';

export type Query = Record<string, string | number | boolean | null | undefined>;

/** Turns filters into ?a=1&b=2. Empty filters are left out. */
export function toParams(query: Query): HttpParams {
  let params = new HttpParams();
  for (const [key, value] of Object.entries(query)) {
    const text = typeof value === 'string' ? value.trim() : value;
    if (text !== null && text !== undefined && text !== '') params = params.set(key, text);
  }
  return params;
}
