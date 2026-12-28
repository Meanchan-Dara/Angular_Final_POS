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
import { ListState } from '@app/components/list-state/list-state';
import { Modal } from '@app/components/modal/modal';
import { Contact, Product } from '@app/models';
import { UsdPipe } from '@app/pipes/money.pipes';
import { ProductService } from '@app/services/api/product.service';
import { StockInService } from '@app/services/api/stock-in.service';
import { errorMessage } from '@app/utils/error-message';
import { round2 } from '@app/utils/money';
import { PagedList } from '@app/utils/paged-list';

interface StockInLine {
  product: Product;
  qty: number | null; // null = the box is empty
  cost: number | null;
}

/** One delivery: search the products on the left, fill in quantity and cost on the right. */
@Component({
  selector: 'app-stock-in-form',
  imports: [FormsModule, UsdPipe, Icon, ListState, Modal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './stock-in-form.html',
})
export class StockInForm {
  private readonly productService = inject(ProductService);
  private readonly stockInService = inject(StockInService);

  readonly suppliers = input.required<Contact[]>();
  readonly saved = output<void>();
  readonly closed = output<void>();

  protected readonly activeSuppliers = computed(() => this.suppliers().filter((s) => s.isActive));
  protected readonly supplierId = signal(0);

  protected readonly search = signal('');
  protected readonly products = new PagedList<Product>((page) =>
    this.productService.getAll({ search: this.search(), isActive: true, page, pageSize: 8 }),
  );

  protected readonly lines = signal<StockInLine[]>([]);
  protected readonly total = computed(() =>
    round2(this.lines().reduce((sum, l) => sum + (l.qty ?? 0) * round2(l.cost ?? 0), 0)),
  );
  protected readonly isValid = computed(
    () =>
      this.supplierId() > 0 &&
      this.lines().length > 0 &&
      this.lines().every((l) => this.qtyIsValid(l) && this.costIsValid(l)),
  );

  protected readonly saving = signal(false);
  protected readonly error = signal('');

  protected qtyIsValid(line: StockInLine): boolean {
    return Number.isInteger(line.qty) && line.qty! >= 1 && line.qty! <= 1_000_000;
  }

  protected costIsValid(line: StockInLine): boolean {
    return line.cost !== null && line.cost >= 0 && line.cost <= 9_999_999.99;
  }

  /** A product already in the list gets one more, because the backend takes each product once. */
  protected add(product: Product): void {
    const exists = this.lines().some((l) => l.product.id === product.id);
    this.lines.update((lines) =>
      exists
        ? lines.map((l) => (l.product.id === product.id ? { ...l, qty: (l.qty ?? 0) + 1 } : l))
        : [...lines, { product, qty: 1, cost: product.costPrice }],
    );
  }

  /** Enter in the search box: the scanner typed a barcode. */
  protected scan(): void {
    const text = this.search().trim();
    if (!/^[0-9A-Za-z-]+$/.test(text)) return;

    this.search.set('');
    this.productService.getByBarcode(text).subscribe({
      next: (product) => {
        this.add(product);
        this.products.search();
      },
      error: () => {
        if (this.search() === '') this.search.set(text);
        this.products.search(); // shows "not found", or the products with this text in the name
      },
    });
  }

  protected update(line: StockInLine, change: Partial<StockInLine>): void {
    this.lines.update((lines) =>
      lines.map((l) => (l.product.id === line.product.id ? { ...l, ...change } : l)),
    );
  }

  protected remove(line: StockInLine): void {
    this.lines.update((lines) => lines.filter((l) => l !== line));
  }

  protected save(): void {
    if (!this.isValid() || this.saving()) return;
    this.saving.set(true);
    this.error.set('');

    this.stockInService
      .create({
        supplierId: this.supplierId(),
        items: this.lines().map((l) => ({
          productId: l.product.id,
          qty: l.qty!,
          cost: round2(l.cost!),
        })),
      })
      .subscribe({
        next: () => this.saved.emit(),
        error: (e) => {
          this.error.set(errorMessage(e));
          this.saving.set(false);
        },
      });
  }
}
