import { Component, computed, inject, signal } from '@angular/core';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { environment } from '../../../environments/environment';
import { STORE_INFO } from '../../core/config/store-info.config';
import { ThemeService } from '../../core/services/theme.service';
import { CartService } from '../../features/storefront/services/cart.service';
import { ReviewsMarqueeComponent } from '../../shared/components/reviews-marquee/reviews-marquee.component';

@Component({
  selector: 'app-store-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatButtonModule,
    MatIconModule,
    MatBadgeModule,
    MatTooltipModule,
    ReviewsMarqueeComponent,
  ],
  templateUrl: './store-layout.component.html',
  styleUrl: './store-layout.component.scss',
})
export class StoreLayoutComponent {
  readonly themeService = inject(ThemeService);
  readonly cartService = inject(CartService);

  readonly appName = environment.appName;
  readonly storeInfo = STORE_INFO;
  readonly mobileNavOpen = signal(false);
  readonly isDark = this.themeService.isDark;
  readonly cartCount = this.cartService.itemCount;
  readonly themeLabel = computed(() =>
    this.isDark() ? 'Switch to light theme' : 'Switch to dark theme'
  );
  readonly currentYear = new Date().getFullYear();

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  toggleMobileNav(): void {
    this.mobileNavOpen.update((open) => !open);
  }

  closeMobileNav(): void {
    this.mobileNavOpen.set(false);
  }
}
