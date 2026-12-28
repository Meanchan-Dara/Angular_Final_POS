import { ChangeDetectionStrategy, Component } from '@angular/core';

/** The picture of the shop: a DR-MART paper bag full of food. */
@Component({
  selector: 'app-grocery-bag',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block', 'aria-hidden': 'true' },
  templateUrl: './grocery-bag.html',
})
export class GroceryBag {}
