import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Modal } from '@app/components/modal/modal';
import { ProductPhoto } from '@app/components/product-photo/product-photo';
import { Category, Product } from '@app/models';
import { ProductService } from '@app/services/api/product.service';
import { errorMessage } from '@app/utils/error-message';
import { round2 } from '@app/utils/money';
import { BARCODE_PATTERN, notBlank } from '@app/utils/validators';

const MAX_PHOTO_BYTES = 2 * 1024 * 1024; // the limit of the backend

@Component({
  selector: 'app-product-form',
  imports: [ReactiveFormsModule, Modal, ProductPhoto],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-form.html',
})
export class ProductForm implements OnInit {
  private readonly productService = inject(ProductService);

  readonly product = input.required<Product | null>(); // null = a new product
  readonly categories = input.required<Category[]>();
  readonly saved = output<Product>();
  readonly closed = output<void>();

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [notBlank, Validators.maxLength(150)]],
    categoryId: [0, Validators.min(1)],
    barcode: ['', [Validators.maxLength(50), Validators.pattern(BARCODE_PATTERN)]],
    costPrice: [0, [Validators.required, Validators.min(0), Validators.max(9_999_999.99)]],
    sellPrice: [0, [Validators.required, Validators.min(0.01), Validators.max(9_999_999.99)]],
    reorderLevel: [
      5,
      [
        Validators.required,
        Validators.min(0),
        Validators.max(1_000_000),
        Validators.pattern(/^\d+$/),
      ],
    ],
    isActive: [true],
  });

  /** Set after a new product is saved but its photo is not, so saving again does not create it twice. */
  private createdId: number | null = null;

  private file: File | null = null;
  private previewUrl: string | null = null;
  protected readonly photo = signal<string | null>(null);

  protected readonly saving = signal(false);
  protected readonly error = signal('');

  /** Active categories, and the current one even if it is closed now. */
  protected readonly choices = computed(() =>
    this.categories().filter((c) => c.isActive || c.id === this.product()?.categoryId),
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => this.freePreview());
  }

  ngOnInit(): void {
    const product = this.product();
    if (!product) return;
    this.form.patchValue({ ...product, barcode: product.barcode ?? '' });
    this.photo.set(product.photo);
  }

  protected choosePhoto(input: HTMLInputElement): void {
    const file = input.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      this.error.set('រូបភាពត្រូវជាប្រភេទ JPG, PNG ឬ WEBP។');
      input.value = '';
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      this.error.set('រូបភាពត្រូវមានទំហំមិនលើស 2 MB។');
      input.value = '';
      return;
    }

    this.error.set('');
    this.file = file;
    this.freePreview();
    this.previewUrl = URL.createObjectURL(file);
    this.photo.set(this.previewUrl);
  }

  protected save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving()) return;

    const value = this.form.getRawValue();
    const request = {
      ...value,
      name: value.name.trim(),
      barcode: value.barcode.trim() || null,
      costPrice: round2(value.costPrice),
      sellPrice: round2(value.sellPrice),
    };
    const id = this.product()?.id ?? this.createdId;

    this.saving.set(true);
    this.error.set('');
    (id ? this.productService.update(id, request) : this.productService.create(request)).subscribe({
      next: (product) => {
        this.createdId = product.id;
        this.savePhoto(product);
      },
      error: (e) => this.fail(errorMessage(e)),
    });
  }

  private savePhoto(product: Product): void {
    if (!this.file) {
      this.saved.emit(product);
      return;
    }
    this.productService.updatePhoto(product.id, this.file).subscribe({
      next: (updated) => this.saved.emit(updated),
      error: (e) => this.fail(`បានរក្សាទុកទំនិញ ប៉ុន្តែរូបភាពមិនបានទេ៖ ${errorMessage(e)}`),
    });
  }

  private fail(message: string): void {
    this.saving.set(false);
    this.error.set(message);
  }

  private freePreview(): void {
    if (this.previewUrl) URL.revokeObjectURL(this.previewUrl);
  }
}
