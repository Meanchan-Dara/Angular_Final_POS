import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Observable, catchError, forkJoin, map, of, throwError } from 'rxjs';
import { CartLine, Contact, DiscountType, Product } from '@app/models';
import { round2 } from '@app/utils/money';
import { ProductService } from './api/product.service';
import { AuthService } from './auth.service';

/** The sale that is being made. It lives here, so opening another page does not lose it. */
@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly productService = inject(ProductService);
  private readonly auth = inject(AuthService);
  private ownerId: number | null = null;

  readonly lines = signal<CartLine[]>([]);
  readonly customer = signal<Contact | null>(null);
  readonly discountType = signal<DiscountType>('usd');
  readonly discountValue = signal(0);

  readonly count = computed(() => this.lines().reduce((sum, l) => sum + l.qty, 0));
  readonly subTotal = computed(() =>
    round2(this.lines().reduce((sum, l) => sum + l.qty * l.product.sellPrice, 0)),
  );
  /** Always in USD, because the backend takes only USD. */
  readonly discount = computed(() =>
    this.discountType() === 'usd'
      ? round2(this.discountValue())
      : round2((this.subTotal() * this.discountValue()) / 100),
  );
  readonly discountIsValid = computed(
    () => this.discount() >= 0 && this.discount() <= this.subTotal(),
  );
  readonly total = computed(() => Math.max(0, round2(this.subTotal() - this.discount())));

  constructor() {
    // The next cashier must not continue the sale of the one before
    effect(() => {
      const userId = this.auth.user()?.id;
      if (!userId) return;
      if (this.ownerId && this.ownerId !== userId) this.clear();
      this.ownerId = userId;
    });
  }

  /** Adds one. Returns false when there is no more stock. */
  add(product: Product): boolean {
    const line = this.lines().find((l) => l.product.id === product.id);
    const qty = (line?.qty ?? 0) + 1;
    if (qty > product.qtyInStock) return false;

    this.lines.update((lines) =>
      line ? lines.map((l) => (l === line ? { product, qty } : l)) : [...lines, { product, qty }],
    );
    return true;
  }

  /** Keeps the quantity between 1 and the stock. */
  setQty(productId: number, qty: number): void {
    this.lines.update((lines) =>
      lines.map((l) =>
        l.product.id === productId
          ? { ...l, qty: Math.min(Math.max(1, Math.floor(qty) || 1), l.product.qtyInStock) }
          : l,
      ),
    );
  }

  remove(productId: number): void {
    this.lines.update((lines) => lines.filter((l) => l.product.id !== productId));
  }

  clear(): void {
    this.lines.set([]);
    this.customer.set(null);
    this.discountType.set('usd');
    this.discountValue.set(0);
  }

  /**
   * Reads price and stock again before taking money, because the backend uses its own price.
   * Returns true when something in the cart changed.
   */
  refresh(): Observable<boolean> {
    const before = this.lines();
    if (before.length === 0) return of(false);

    return forkJoin(
      before.map((l) =>
        this.productService.getById(l.product.id).pipe(
          // Deleted in the meantime: remove it. Any other error stops the refresh.
          catchError((e) => (e.status === 404 ? of(null) : throwError(() => e))),
        ),
      ),
    ).pipe(
      map((products) => {
        const after = before.flatMap((l, i) => {
          const product = products[i];
          if (!product?.isActive || product.qtyInStock < 1) return [];
          return [{ product, qty: Math.min(l.qty, product.qtyInStock) }];
        });
        this.lines.set(after);
        return (
          after.length !== before.length ||
          after.some(
            (l, i) =>
              l.qty !== before[i].qty || l.product.sellPrice !== before[i].product.sellPrice,
          )
        );
      }),
    );
  }
}
