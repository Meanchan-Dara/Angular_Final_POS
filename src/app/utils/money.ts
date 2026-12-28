import { Payment, SaleDetail } from '@app/models';

/** Rounds to 2 decimals. toFixed first, because 1.005 * 100 is 100.49999999999999 in JavaScript. */
export function round2(value: number): number {
  return Math.round(Number((value * 100).toFixed(6))) / 100;
}

/** The whole total in riel, rounded up, the same as the backend asks for. */
export function toKhr(usd: number, rate: number): number {
  return Math.ceil(round2(usd * rate));
}

export interface PaymentCheck {
  /** Still to pay. 0 when the payment is enough. */
  remainingUsd: number;
  remainingKhr: number;
  /** To give back. The same money, shown in both currencies. */
  changeUsd: number;
  changeKhr: number;
  /** KHQR and Card cannot be more than the total, because change is given in cash. */
  nonCashTooMuch: boolean;
  isValid: boolean;
}

/** The same rules as SaleService.EnsurePaidEnough in the backend. Compares in riel, so it needs no division. */
export function checkPayments(total: number, rate: number, payments: Payment[]): PaymentCheck {
  const inKhr = (list: Payment[]) =>
    round2(list.reduce((sum, p) => sum + (p.currency === 'KHR' ? p.amount : p.amount * rate), 0));

  const totalKhr = round2(total * rate);
  const paidKhr = inKhr(payments);
  const nonCashTooMuch = inKhr(payments.filter((p) => p.method !== 'Cash')) > Math.ceil(totalKhr);

  const missingKhr = Math.max(0, round2(totalKhr - paidKhr));
  const extraKhr = Math.max(0, round2(paidKhr - totalKhr));

  return {
    remainingUsd: Math.ceil(round2((missingKhr / rate) * 100)) / 100,
    remainingKhr: Math.ceil(missingKhr),
    // Rounded down, so the shop never gives back more than it received
    changeUsd: Math.floor(round2((extraKhr / rate) * 100)) / 100,
    changeKhr: Math.floor(extraKhr),
    nonCashTooMuch,
    isValid: missingKhr === 0 && !nonCashTooMuch,
  };
}

/** The rate of an old invoice. It is saved only with riel payments, so otherwise use today's rate. */
export function saleRate(sale: SaleDetail, todayRate: number): number {
  return sale.payments.find((p) => p.currency === 'KHR')?.exchangeRate ?? todayRate;
}

/** From the payments, the same as on the payment screen, not from the change in rounded dollars. */
export function saleChangeKhr(sale: SaleDetail, todayRate: number): number {
  return checkPayments(sale.totalAmount, saleRate(sale, todayRate), sale.payments).changeKhr;
}
