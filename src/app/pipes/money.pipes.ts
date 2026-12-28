import { Pipe, PipeTransform } from '@angular/core';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const khr = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/** 1234.5 -> $1,234.50 */
@Pipe({ name: 'usd' })
export class UsdPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return usd.format(value ?? 0);
  }
}

/** 13325 -> 13,325៛ */
@Pipe({ name: 'khr' })
export class KhrPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return `${khr.format(value ?? 0)}៛`;
  }
}
