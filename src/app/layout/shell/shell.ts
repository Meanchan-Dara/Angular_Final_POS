import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Icon, IconName } from '@app/components/icon/icon';
import { ROLE_LABELS } from '@app/constants/labels';
import { SHOP } from '@app/constants/shop.config';
import { ChangePassword } from '@app/layout/change-password/change-password';
import { Role } from '@app/models';
import { AuthService } from '@app/services/auth.service';

interface MenuItem {
  url: string;
  label: string;
  icon: IconName;
  roles?: Role[]; // empty = everyone
}

const MANAGERS: Role[] = ['Admin', 'Manager'];

const MENU: MenuItem[] = [
  { url: '/pos', label: 'លក់ទំនិញ', icon: 'register' },
  { url: '/sales', label: 'វិក្កយបត្រ', icon: 'receipt' },
  { url: '/customers', label: 'អតិថិជន', icon: 'people' },
  { url: '/dashboard', label: 'ទិដ្ឋភាពទូទៅ', icon: 'dashboard', roles: MANAGERS },
  { url: '/products', label: 'ទំនិញ', icon: 'box', roles: MANAGERS },
  { url: '/categories', label: 'ប្រភេទទំនិញ', icon: 'tag', roles: MANAGERS },
  { url: '/stock-ins', label: 'ស្តុកចូល', icon: 'stockIn', roles: MANAGERS },
  { url: '/suppliers', label: 'អ្នកផ្គត់ផ្គង់', icon: 'truck', roles: MANAGERS },
  { url: '/reports', label: 'របាយការណ៍', icon: 'chart', roles: MANAGERS },
  { url: '/users', label: 'អ្នកប្រើប្រាស់', icon: 'shield', roles: ['Admin'] },
];

/** The menu around every page after login. */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon, ChangePassword],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shell.html',
})
export class Shell {
  protected readonly auth = inject(AuthService);
  protected readonly shop = SHOP;

  protected readonly menuOpen = signal(false); // only for small screens
  protected readonly changingPassword = signal(false);

  protected readonly menu = computed(() =>
    MENU.filter((item) => !item.roles || this.auth.hasRole(...item.roles)),
  );
  protected readonly roleText = computed(() =>
    (this.auth.user()?.roles ?? []).map((role) => ROLE_LABELS[role] ?? role).join(', '),
  );

  constructor() {
    // The interceptor already logs out on 401. On other errors, keep the saved account.
    this.auth.refreshUser().subscribe({ error: () => {} });
  }
}
