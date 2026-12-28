import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CustomerPicker } from '@app/components/customer-picker/customer-picker';
import { Icon } from '@app/components/icon/icon';
import { ListState } from '@app/components/list-state/list-state';
import { Modal } from '@app/components/modal/modal';
import { Pagination } from '@app/components/pagination/pagination';
import { ProductPhoto } from '@app/components/product-photo/product-photo';
import { Receipt } from '@app/components/receipt/receipt';
import { Category, Contact, Product, SaleDetail } from '@app/models';
import { KhrPipe, UsdPipe } from '@app/pipes/money.pipes';
import { CategoryService } from '@app/services/api/category.service';
import { ProductService } from '@app/services/api/product.service';
import { SaleService } from '@app/services/api/sale.service';
import { CartService } from '@app/services/cart.service';
import { ToastService } from '@app/services/toast.service';
import { errorMessage } from '@app/utils/error-message';
import { saleChangeKhr, toKhr } from '@app/utils/money';
import { PagedList } from '@app/utils/paged-list';
import { Checkout } from './checkout/checkout';

/** The sale screen: products on the left, the cart on the right. */
@Component({
  selector: 'app-pos',
  imports: [
    FormsModule,
    UsdPipe,
    KhrPipe,
    Icon,
    ListState,
    Pagination,
    ProductPhoto,
    CustomerPicker,
    Checkout,
    Modal,
    Receipt,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pos.html',
})
export class Pos {
  private readonly productService = inject(ProductService);
  private readonly saleService = inject(SaleService);
  private readonly toast = inject(ToastService);
  protected readonly cart = inject(CartService);

  private readonly searchBox = viewChild.required<ElementRef<HTMLInputElement>>('searchBox');

  // ---------- Products ----------

  protected readonly categories = signal<Category[]>([]);
  protected readonly categoryId = signal<number | null>(null);
  protected readonly search = signal('');
  protected readonly products = new PagedList<Product>((page) =>
    this.productService.getAll({
      search: this.search(),
      categoryId: this.categoryId(),
      isActive: true,
      page,
      pageSize: 40,
    }),
  );

  // ---------- Sale ----------

  protected readonly rate = signal(0);
  protected readonly totalKhr = computed(() => toKhr(this.cart.total(), this.rate()));

  protected readonly cartOpen = signal(false); // only for small screens
  protected readonly pickingCustomer = signal(false);
  protected readonly preparing = signal(false);
  protected readonly checkingOut = signal(false);
  protected readonly saleChangeKhr = saleChangeKhr;
  protected readonly finishedSale = signal<SaleDetail | null>(null);

  protected readonly canCheckout = computed(
    () =>
      this.cart.lines().length > 0 &&
      this.cart.discountIsValid() &&
      this.rate() > 0 &&
      !this.preparing(),
  );

  constructor() {
    inject(CategoryService)
      .getAll({ isActive: true })
      .subscribe({
        next: (list) => this.categories.set(list.filter((c) => c.productCount > 0)),
        error: () => {}, // the product list shows the same problem
      });
    this.loadRate();
  }

  protected loadRate(): void {
    this.saleService.getExchangeRate().subscribe({
      next: (r) => this.rate.set(r.khrPerUsd),
      error: (e) => this.toast.error(errorMessage(e)),
    });
  }

  protected chooseCategory(id: number | null): void {
    this.categoryId.set(id);
    this.products.search();
  }

  protected add(product: Product): void {
    if (this.preparing() || this.checkingOut()) return;
    if (!this.cart.add(product))
      this.toast.error(`ស្តុក «${product.name}» នៅសល់តែ ${product.qtyInStock}`);
  }

  /**
   * Enter in the search box. A barcode scanner types the code and then presses Enter.
   * The box is emptied at once, so the next scan does not continue the old text.
   */
  protected scan(): void {
    const text = this.search().trim();
    if (!text) return;

    // Not a barcode, for example a Khmer name: just search now
    if (!/^[0-9A-Za-z-]+$/.test(text)) {
      this.products.search();
      return;
    }

    this.search.set('');
    this.productService.getByBarcode(text).subscribe({
      next: (product) => {
        this.add(product);
        this.products.search();
      },
      error: (e) => {
        if (e.status !== 404) {
          this.toast.error(errorMessage(e));
          return;
        }
        // Maybe it is a part of a name. Put it back, unless something new was typed.
        if (this.search() === '') this.search.set(text);
        this.products.search();
      },
    });
  }

  // ---------- Cart ----------

  protected changeQty(productId: number, input: HTMLInputElement): void {
    this.cart.setQty(productId, input.valueAsNumber);
    // The value can be corrected to the same number as before, and then Angular does not write it again
    const line = this.cart.lines().find((l) => l.product.id === productId);
    if (line) input.value = String(line.qty);
  }

  protected chooseCustomer(customer: Contact): void {
    this.cart.customer.set(customer);
    this.pickingCustomer.set(false);
  }

  protected startCheckout(): void {
    this.preparing.set(true);
    this.cart.refresh().subscribe({
      next: (changed) => {
        this.preparing.set(false);
        if (changed) {
          this.toast.error('តម្លៃ ឬស្តុកបានផ្លាស់ប្តូរ។ សូមពិនិត្យបញ្ជីម្តងទៀត។');
          this.products.reload();
        } else {
          this.checkingOut.set(true);
        }
      },
      error: (e) => {
        this.preparing.set(false);
        this.toast.error(errorMessage(e));
      },
    });
  }

  protected finish(sale: SaleDetail): void {
    this.checkingOut.set(false);
    this.cartOpen.set(false);
    this.cart.clear();
    this.finishedSale.set(sale);
    this.products.reload(); // the stock is lower now
  }

  protected nextSale(): void {
    this.finishedSale.set(null);
    this.searchBox().nativeElement.focus();
  }
}
