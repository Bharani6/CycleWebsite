import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { ThemeService } from '../../core/services/theme.service';
import { InitialsPipe } from '../../shared/pipes/initials.pipe';

interface NavItem {
  readonly label: string;
  readonly icon: string;
  readonly route: string;
  readonly description: string;
}

const NAV_ITEMS: readonly NavItem[] = [
  {
    label: 'Dashboard',
    icon: 'dashboard',
    route: '/admin/dashboard',
    description: 'Sales & showroom overview',
  },
  {
    label: 'Inventory',
    icon: 'pedal_bike',
    route: '/admin/inventory',
    description: 'Manage cycles & stock',
  },
  {
    label: 'Staff & Users',
    icon: 'group',
    route: '/admin/users',
    description: 'Team & customer accounts',
  },
];

@Component({
  selector: 'app-shell-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatTooltipModule,
    MatDividerModule,
    InitialsPipe,
  ],
  templateUrl: './shell-layout.component.html',
  styleUrl: './shell-layout.component.scss',
})
export class ShellLayoutComponent {
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly notification = inject(NotificationService);
  readonly authService = inject(AuthService);
  readonly themeService = inject(ThemeService);

  readonly appName = environment.appName;
  readonly isMockMode = environment.useMockApi;
  readonly navItems = NAV_ITEMS;
  readonly mobileMenuOpen = signal(false);

  private readonly isHandset$ = this.breakpointObserver
    .observe('(max-width: 959.98px)')
    .pipe(map((state) => state.matches));

  readonly isMobile = toSignal(this.isHandset$, { initialValue: false });
  readonly currentUser = this.authService.currentUser;
  readonly isDark = this.themeService.isDark;
  readonly themeLabel = computed(() =>
    this.isDark() ? 'Switch to light theme' : 'Switch to dark theme'
  );

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  closeMobileMenuIfNeeded(): void {
    if (this.isMobile()) {
      this.mobileMenuOpen.set(false);
    }
  }

  onProfileHint(): void {
    this.notification.info('Connect your identity provider in AuthService to manage profiles.');
  }
}
