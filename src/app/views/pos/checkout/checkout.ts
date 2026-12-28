import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Icon } from '@app/components/icon/icon';
import { Modal } from '@app/components/modal/modal';
import { PAYMENT_LABELS } from '@app/constants/labels';
import { Currency, Payment, PaymentMethod, SaleDetail } from '@app/models';
import { KhrPipe, UsdPipe } from '@app/pipes/money.pipes';
import { SaleService } from '@app/services/api/sale.service';
import { CartService } from '@app/services/cart.service';
import { errorMessage } from '@app/utils/error-message';
import { checkPayments, round2, toKhr } from '@app/utils/money';

interface PaymentLine {
  id: number;
  method: PaymentMethod;
  currency: Currency;
  amount: number | null;
}

const NOTES: Record<Currency, number[]> = {
  USD: [1, 5, 10, 20, 50, 100],
  KHR: [1000, 5000, 10000, 20000, 50000, 100000],
};

/** Takes the money. A customer can pay in several parts, for example 10$ in cash and the rest with KHQR. */
@Component({
  selector: 'app-checkout',
  imports: [FormsModule, Modal, Icon, UsdPipe, KhrPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './checkout.html',
})
export class Checkout {
  private readonly sales = inject(SaleService);
  protected readonly cart = inject(CartService);

  readonly rate = input.required<number>();
  readonly paid = output<SaleDetail>();
  readonly closed = output<void>();

  protected readonly methods: PaymentMethod[] = ['Cash', 'KHQR', 'Card'];
  protected readonly methodLabels = PAYMENT_LABELS;
  protected readonly notes = NOTES;
  protected readonly maxLines = 10; // the limit of the backend

  private nextId = 2;
  protected readonly lines = signal<PaymentLine[]>([
    { id: 1, method: 'Cash', currency: 'USD', amount: null },
  ]);
  protected readonly saving = signal(false);
  protected readonly error = signal('');

  protected readonly totalKhr = computed(() => toKhr(this.cart.total(), this.rate()));
  protected readonly payments = computed<Payment[]>(() =>
    this.lines()
      .map((l) => ({ method: l.method, currency: l.currency, amount: round2(l.amount ?? 0) }))
      .filter((p) => p.amount > 0),
  );
  protected readonly check = computed(() =>
    checkPayments(this.cart.total(), this.rate(), this.payments()),
  );

  protected update(id: number, change: Partial<PaymentLine>): void {
    this.lines.update((lines) => lines.map((l) => (l.id === id ? { ...l, ...change } : l)));
  }

  /** KHQR and card payments are for the exact amount, so fill it in at once. */
  protected setMethod(line: PaymentLine, method: PaymentMethod): void {
    this.update(line.id, { method });
    if (method !== 'Cash') this.fillRest(line);
  }

  protected setCurrency(line: PaymentLine, currency: Currency): void {
    this.update(line.id, { currency, amount: null });
    if (line.method !== 'Cash') this.fillRest({ ...line, currency });
  }

  protected addNote(line: PaymentLine, note: number): void {
    this.update(line.id, { amount: round2((line.amount ?? 0) + note) });
  }

  /** Fills what the other lines do not pay yet. */
  protected fillRest(line: PaymentLine): void {
    const others = this.lines()
      .filter((l) => l.id !== line.id && l.amount)
      .map((l) => ({ method: l.method, currency: l.currency, amount: l.amount! }));
    const rest = checkPayments(this.cart.total(), this.rate(), others);
    const amount = line.currency === 'USD' ? rest.remainingUsd : rest.remainingKhr;
    this.update(line.id, { amount: amount || null });
  }

  protected addLine(): void {
    const line: PaymentLine = { id: this.nextId++, method: 'Cash', currency: 'KHR', amount: null };
    this.lines.update((lines) => [...lines, line]);
  }

  protected removeLine(id: number): void {
    this.lines.update((lines) => lines.filter((l) => l.id !== id));
  }

  protected pay(): void {
    if (this.saving() || !this.check().isValid) return;
    this.saving.set(true);
    this.error.set('');

    this.sales
      .create({
        customerId: this.cart.customer()?.id ?? null,
        discount: this.cart.discount(),
        items: this.cart.lines().map((l) => ({ productId: l.product.id, qty: l.qty })),
        payments: this.payments(),
      })
      .subscribe({
        next: (sale) => this.paid.emit(sale),
        error: (e) => {
          this.error.set(errorMessage(e));
          this.saving.set(false);
        },
      });
  }
}
