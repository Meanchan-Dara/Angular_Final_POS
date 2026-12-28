import { Payment } from '@app/models';
import { checkPayments, round2, toKhr } from './money';

const RATE = 4100;
const cash = (currency: 'USD' | 'KHR', amount: number): Payment => ({
  method: 'Cash',
  currency,
  amount,
});

describe('round2', () => {
  it('rounds half up, also when the number is not exact in binary', () => {
    expect(round2(1.005)).toBe(1.01);
    expect(round2(0.1 + 0.2)).toBe(0.3);
  });
});

describe('toKhr', () => {
  it('rounds up to a whole riel, but not because of binary errors', () => {
    expect(toKhr(2.55, RATE)).toBe(10455);
    expect(toKhr(0.01, 4055)).toBe(41);
  });
});

describe('checkPayments', () => {
  it('says how much is missing', () => {
    const check = checkPayments(3.25, RATE, [cash('USD', 2)]);
    expect(check).toMatchObject({ isValid: false, remainingUsd: 1.25, remainingKhr: 5125 });
  });

  it('gives change for dollars and riel together', () => {
    const check = checkPayments(3.25, RATE, [cash('USD', 3), cash('KHR', 5000)]);
    expect(check).toMatchObject({ isValid: true, changeUsd: 0.96, changeKhr: 3975 });
  });

  it('accepts the exact amount in riel', () => {
    const check = checkPayments(2.55, RATE, [cash('KHR', 10455)]);
    expect(check).toMatchObject({ isValid: true, changeUsd: 0, changeKhr: 0 });
  });

  it('does not accept KHQR or card above the total', () => {
    const check = checkPayments(5, RATE, [{ method: 'KHQR', currency: 'USD', amount: 6 }]);
    expect(check).toMatchObject({ isValid: false, nonCashTooMuch: true });
  });

  it('needs no payment when the discount covers everything', () => {
    expect(checkPayments(0, RATE, []).isValid).toBe(true);
  });

  it('fills the rest so that it is always enough', () => {
    for (let cents = 1; cents < 3000; cents += 7) {
      const total = cents / 100;
      const { remainingUsd, remainingKhr } = checkPayments(total, 4055, []);
      expect(checkPayments(total, 4055, [cash('USD', remainingUsd)]).isValid).toBe(true);
      expect(checkPayments(total, 4055, [cash('KHR', remainingKhr)]).isValid).toBe(true);
    }
  });
});
