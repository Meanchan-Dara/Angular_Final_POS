import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Icon } from '@app/components/icon/icon';
import { ListState } from '@app/components/list-state/list-state';
import { Pagination } from '@app/components/pagination/pagination';
import { ProductPhoto } from '@app/components/product-photo/product-photo';
import { Category, Product } from '@app/models';
import { UsdPipe } from '@app/pipes/money.pipes';
import { CategoryService } from '@app/services/api/category.service';
import { ProductService } from '@app/services/api/product.service';
import { ConfirmService } from '@app/services/confirm.service';
import { ToastService } from '@app/services/toast.service';
import { errorMessage } from '@app/utils/error-message';
import { PagedList } from '@app/utils/paged-list';
import { ProductForm } from './product-form/product-form';

@Component({
  selector: 'app-products',
  imports: [FormsModule, UsdPipe, Icon, ListState, Pagination, ProductPhoto, ProductForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './products.html',
})
export class Products {
  private readonly productService = inject(ProductService);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);

  protected readonly categories = signal<Category[]>([]);
  protected readonly search = signal('');
  protected readonly categoryId = signal('');
  protected readonly isActive = signal('');
  // The dashboard links to /products?lowStock=true
  protected readonly lowStock = signal(
    inject(ActivatedRoute).snapshot.queryParamMap.get('lowStock') === 'true',
  );
  protected readonly list = new PagedList<Product>((page) =>
    this.productService.getAll({
      search: this.search(),
      categoryId: this.categoryId(),
      isActive: this.isActive(),
      lowStock: this.lowStock() || null,
      page,
    }),
  );

  protected readonly formOpen = signal(false);
  protected readonly editing = signal<Product | null>(null);

  constructor() {
    inject(CategoryService)
      .getAll()
      .subscribe({
        next: (list) => this.categories.set(list),
        error: (e) => this.toast.error(errorMessage(e)),
      });
  }

  protected open(product: Product | null): void {
    this.editing.set(product);
    this.formOpen.set(true);
  }

  protected saved(product: Product): void {
    this.formOpen.set(false);
    this.toast.success(`បានរក្សាទុក «${product.name}»`);
    this.list.reload();
  }

  /** Closed without saving everything. The product itself may be saved already, without its photo. */
  protected closeForm(): void {
    this.formOpen.set(false);
    this.list.reload();
  }

  protected async remove(product: Product): Promise<void> {
    const yes = await this.confirm.ask({
      title: 'លុបទំនិញ',
      message: `លុប «${product.name}» មែនទេ? សកម្មភាពនេះមិនអាចត្រឡប់វិញបានទេ។`,
      confirmLabel: 'លុប',
    });
    if (!yes) return;

    this.productService.delete(product.id).subscribe({
      next: () => {
        this.toast.success(`បានលុប «${product.name}»`);
        this.list.reload();
      },
      error: (e) => this.toast.error(errorMessage(e)),
    });
  }
}
