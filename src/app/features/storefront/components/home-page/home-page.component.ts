import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { STORE_INFO } from '../../../../core/config/store-info.config';
import { NotificationService } from '../../../../core/services/notification.service';
import { ThemeService } from '../../../../core/services/theme.service';
import { StateViewComponent } from '../../../../shared/components/state-view/state-view.component';
import { CATEGORY_IMAGE_MAP, Cycle, CycleCategory } from '../../models/cycle.model';
import { CartService } from '../../services/cart.service';
import { CycleService } from '../../services/cycle.service';
import { CycleCardComponent } from '../cycle-card/cycle-card.component';

interface CategoryTile {
  readonly category: CycleCategory;
  readonly tagline: string;
  readonly imageUrl: string;
}

interface TrustItem {
  readonly icon: string;
  readonly title: string;
  readonly copy: string;
}

interface BrandChip {
  readonly label: string;
  readonly query: string;
  readonly logoUrl: string;
  readonly darkLogoUrl?: string;
}

const CATEGORY_TILES: readonly CategoryTile[] = [
  { category: 'Kids', tagline: 'Basket bikes, push tri-cycles & junior rides', imageUrl: CATEGORY_IMAGE_MAP.Kids },
  { category: 'Adult', tagline: 'Ladybird & everyday city commuters', imageUrl: CATEGORY_IMAGE_MAP.Adult },
  { category: 'Mountain', tagline: 'Trail hardtails, disc & fat-tyre MTBs', imageUrl: CATEGORY_IMAGE_MAP.Mountain },
  { category: 'Road', tagline: 'Fast aero endurance rides', imageUrl: CATEGORY_IMAGE_MAP.Road },
  { category: 'Remote Control', tagline: 'RC bikes & battery ride-on jeeps', imageUrl: CATEGORY_IMAGE_MAP['Remote Control'] },
];

const BRAND_CHIPS: readonly BrandChip[] = [
  {
    label: 'HERCULES',
    query: 'Hercules',
    logoUrl: '/images/brands/hercules.svg',
    darkLogoUrl: '/images/brands/hercules-dark.svg',
  },
  {
    label: 'HERO CYCLES',
    query: 'Hero',
    logoUrl: '/images/brands/hero.svg',
    darkLogoUrl: '/images/brands/hero-dark.svg',
  },
  {
    label: 'BSA',
    query: 'BSA',
    logoUrl: '/images/brands/bsa.svg',
    darkLogoUrl: '/images/brands/bsa-dark.svg',
  },
  {
    label: 'MONTRA',
    query: 'Montra',
    logoUrl: '/images/brands/montra.svg',
    darkLogoUrl: '/images/brands/montra-dark.svg',
  },
  {
    label: 'FIREFOX',
    query: 'Firefox',
    logoUrl: '/images/brands/firefox.svg',
    darkLogoUrl: '/images/brands/firefox-dark.svg',
  },
  {
    label: 'LEADER',
    query: 'Leader',
    logoUrl: '/images/brands/leader.svg',
    darkLogoUrl: '/images/brands/leader-dark.svg',
  },
  {
    label: 'AVON',
    query: 'Avon',
    logoUrl: '/images/brands/avon.svg',
    darkLogoUrl: '/images/brands/avon-dark.svg',
  },
];

const TRUST_ITEMS: readonly TrustItem[] = [
  {
    icon: 'build_circle',
    title: 'Free Pro Assembly',
    copy: 'Tuned, torqued, and safety-checked before delivery.',
  },
  {
    icon: 'calendar_month',
    title: 'Free 90-Day Tune-Up',
    copy: 'Complimentary brake, gear, and wheel calibration.',
  },
  {
    icon: 'verified_user',
    title: 'Genuine Warranty',
    copy: 'Official manufacturer coverage on frames and parts.',
  },
  {
    icon: 'credit_card',
    title: 'Easy EMI Inquiry',
    copy: 'Flexible monthly installment options at the counter.',
  },
];

@Component({
  selector: 'app-home-page',
  imports: [
    RouterLink,
    MatButtonModule,
    MatIconModule,
    CycleCardComponent,
    StateViewComponent,
  ],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.scss',
})
export class HomePageComponent implements OnInit {
  private readonly cycleService = inject(CycleService);
  private readonly cartService = inject(CartService);
  private readonly notification = inject(NotificationService);
  private readonly themeService = inject(ThemeService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly sanitizer = inject(DomSanitizer);

  readonly isDark = this.themeService.isDark;
  readonly categories = CATEGORY_TILES;
  readonly brandChips = BRAND_CHIPS;
  readonly trustItems = TRUST_ITEMS;
  readonly storeInfo = STORE_INFO;
  readonly mapEmbedUrl: SafeResourceUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
    STORE_INFO.mapEmbedUrl
  );
  readonly featuredCycles = signal<readonly Cycle[]>([]);
  readonly isLoading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.loadFeatured();
  }

  loadFeatured(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.cycleService
      .getFeaturedCycles()
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (cycles) => this.featuredCycles.set(cycles.slice(0, 5)),
        error: () => this.errorMessage.set('Could not load featured cycles right now.'),
      });
  }

  onQuickAdd(cycle: Cycle): void {
    const defaultSize = cycle.frameSizes[0] ?? 'M';
    const defaultColor = cycle.colors[0] ?? { name: 'Standard', hex: '#111318' };
    this.cartService.addItem(cycle, defaultSize, defaultColor.name, defaultColor.hex, 1);
    this.notification.success(`Added ${cycle.name} (${defaultSize}) to your cart.`);
  }
}
