import { ChangeDetectionStrategy, Component, computed, input, linkedSignal } from '@angular/core';
import { Icon } from '@app/components/icon/icon';

const TINTS = [
  'bg-emerald-100 text-emerald-700',
  'bg-amber-100 text-amber-700',
  'bg-sky-100 text-sky-700',
  'bg-rose-100 text-rose-700',
  'bg-violet-100 text-violet-700',
  'bg-lime-100 text-lime-700',
];

/** The photo of a product. Without one: the first letter of the name on a soft colour. */
@Component({
  selector: 'app-product-photo',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex items-center justify-center overflow-hidden', '[class]': 'tint()' },
  templateUrl: './product-photo.html',
})
export class ProductPhoto {
  readonly photo = input.required<string | null>();
  readonly name = input('');
  readonly iconSize = input(20);

  protected readonly src = linkedSignal(() => this.photo());
  protected readonly letter = computed(() => this.name().trim().charAt(0).toUpperCase());

  /** The same name always gets the same colour. */
  protected readonly tint = computed(() => {
    const name = this.name();
    if (!name) return 'bg-canvas text-muted/60';
    const sum = [...name].reduce((total, letter) => total + letter.charCodeAt(0), 0);
    return TINTS[sum % TINTS.length];
  });
}
