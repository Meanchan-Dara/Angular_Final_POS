import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  FormsModule,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Icon } from '@app/components/icon/icon';
import { ListState } from '@app/components/list-state/list-state';
import { Modal } from '@app/components/modal/modal';
import { Category } from '@app/models';
import { CategoryService } from '@app/services/api/category.service';
import { ConfirmService } from '@app/services/confirm.service';
import { ToastService } from '@app/services/toast.service';
import { errorMessage } from '@app/utils/error-message';
import { notBlank } from '@app/utils/validators';

@Component({
  selector: 'app-categories',
  imports: [FormsModule, ReactiveFormsModule, Icon, ListState, Modal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './categories.html',
})
export class Categories {
  private readonly categoryService = inject(CategoryService);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);

  private readonly categories = signal<Category[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');

  // The backend returns every category at once, so the search runs here
  protected readonly search = signal('');
  protected readonly visible = computed(() => {
    const text = this.search().trim().toLowerCase();
    return this.categories().filter((c) => c.name.toLowerCase().includes(text));
  });

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [notBlank, Validators.maxLength(100)]],
    isActive: [true],
  });
  protected readonly formOpen = signal(false);
  protected readonly editing = signal<Category | null>(null);
  protected readonly saving = signal(false);
  protected readonly formError = signal('');

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.categoryService.getAll().subscribe({
      next: (list) => {
        this.categories.set(list);
        this.error.set('');
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set(errorMessage(e));
        this.loading.set(false);
      },
    });
  }

  protected open(category: Category | null): void {
    this.editing.set(category);
    this.formError.set('');
    this.form.reset(category ? { name: category.name, isActive: category.isActive } : undefined);
    this.formOpen.set(true);
  }

  protected save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving()) return;

    const value = this.form.getRawValue();
    const request = { ...value, name: value.name.trim() };
    const editing = this.editing();

    this.saving.set(true);
    (editing
      ? this.categoryService.update(editing.id, request)
      : this.categoryService.create(request)
    ).subscribe({
      next: () => {
        this.saving.set(false);
        this.formOpen.set(false);
        this.toast.success('បានរក្សាទុកប្រភេទ');
        this.load();
      },
      error: (e) => {
        this.saving.set(false);
        this.formError.set(errorMessage(e));
      },
    });
  }

  protected async remove(category: Category): Promise<void> {
    const yes = await this.confirm.ask({
      title: 'លុបប្រភេទ',
      message: `លុប «${category.name}» មែនទេ? សកម្មភាពនេះមិនអាចត្រឡប់វិញបានទេ។`,
      confirmLabel: 'លុប',
    });
    if (!yes) return;

    this.categoryService.delete(category.id).subscribe({
      next: () => {
        this.toast.success(`បានលុប «${category.name}»`);
        this.load();
      },
      error: (e) => this.toast.error(errorMessage(e)),
    });
  }
}
