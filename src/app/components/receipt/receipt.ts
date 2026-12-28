import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  viewChild,
} from '@angular/core';
import { PAYMENT_LABELS } from '@app/constants/labels';
import { SHOP } from '@app/constants/shop.config';
import { SaleDetail } from '@app/models';
import { KhrPipe, UsdPipe } from '@app/pipes/money.pipes';
import { saleChangeKhr, saleRate, toKhr } from '@app/utils/money';

/** The invoice, on the screen and on 80 mm paper. */
@Component({
  selector: 'app-receipt',
  imports: [DatePipe, UsdPipe, KhrPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './receipt.html',
})
export class Receipt {
  readonly sale = input.required<SaleDetail>();
  /** Today's rate. Used only when nothing was paid in riel. */
  readonly rate = input.required<number>();

  protected readonly shop = SHOP;
  protected readonly paymentLabels = PAYMENT_LABELS;
  private readonly paper = viewChild.required<ElementRef<HTMLElement>>('paper');

  protected readonly saleRate = computed(() => saleRate(this.sale(), this.rate()));
  protected readonly khrTotal = computed(() => toKhr(this.sale().totalAmount, this.saleRate()));
  protected readonly khrChange = computed(() => saleChangeKhr(this.sale(), this.rate()));

  /** Copies the receipt to the end of <body> and prints only that copy (see styles.css). */
  print(): void {
    const root = document.createElement('div');
    root.id = 'print-root';
    root.append(this.paper().nativeElement.cloneNode(true));
    document.body.append(root);
    document.body.classList.add('printing-receipt');

    window.addEventListener(
      'afterprint',
      () => {
        document.body.classList.remove('printing-receipt');
        root.remove();
      },
      { once: true },
    );
    window.print();
  }
}
