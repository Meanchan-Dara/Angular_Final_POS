import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { GroceryBag } from '@app/components/grocery-bag/grocery-bag';
import { Icon } from '@app/components/icon/icon';
import { SHOP } from '@app/constants/shop.config';
import { AuthService } from '@app/services/auth.service';
import { errorMessage } from '@app/utils/error-message';

@Component({
  selector: 'app-login',
  imports: [FormsModule, Icon, GroceryBag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  /** From ?returnUrl=, set when the session expired on some page. */
  readonly returnUrl = input<string>();

  protected readonly shop = SHOP;
  protected readonly userName = signal('');
  protected readonly password = signal('');
  protected readonly showPassword = signal(false);
  protected readonly loading = signal(false);
  protected readonly error = signal('');

  protected login(): void {
    if (this.loading()) return;
    this.loading.set(true);
    this.error.set('');

    this.auth.login(this.userName().trim(), this.password()).subscribe({
      next: () => this.router.navigateByUrl(this.returnUrl() || this.auth.homeUrl()),
      error: (e) => {
        this.error.set(errorMessage(e));
        this.loading.set(false);
      },
    });
  }
}
