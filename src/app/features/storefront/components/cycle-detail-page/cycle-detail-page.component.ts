import { CurrencyPipe } from '@angular/common';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, of, switchMap, tap } from 'rxjs';
import { NotificationService } from '../../../../core/services/notification.service';
import { StateViewComponent } from '../../../../shared/components/state-view/state-view.component';
import { Cycle, CycleColorOption } from '../../models/cycle.model';
import { CartService } from '../../services/cart.service';
import { CycleService } from '../../services/cycle.service';
import { CycleCardComponent } from '../cycle-card/cycle-card.component';

@Component({
  selector: 'app-cycle-detail-page',
  imports: [
    CurrencyPipe,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    StateViewComponent,
    CycleCardComponent,
  ],
  templateUrl: './cycle-detail-page.component.html',
  styleUrl: './cycle-detail-page.component.scss',
})
export class CycleDetailPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly cycleService = inject(CycleService);
  private readonly cartService = inject(CartService);
  private readonly notification = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  readonly cycle = signal<Cycle | null>(null);
  readonly relatedCycles = signal<readonly Cycle[]>([]);
  readonly selectedFrameSize = signal<string>('');
  readonly selectedColor = signal<CycleColorOption | null>(null);
  readonly quantity = signal<number>(1);
  readonly isLoading = signal<boolean>(true);
  readonly errorMessage = signal<string | null>(null);

  readonly discountPercent = computed(() => {
    const c = this.cycle();
    if (!c || c.mrpInr <= c.priceInr) {
      return 0;
    }
    return Math.round(((c.mrpInr - c.priceInr) / c.mrpInr) * 100);
  });

  readonly monthlyEmi = computed(() => {
    const c = this.cycle();
    return c ? Math.round(c.priceInr / 12) : 0;
  });

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        tap(() => {
          this.isLoading.set(true);
          this.errorMessage.set(null);
          this.quantity.set(1);
        }),
        switchMap((params) => {
          const slug = params.get('slug') ?? '';
          return this.cycleService.getCycleBySlug(slug).pipe(
            catchError(() => {
              this.errorMessage.set('We could not find this cycle model in our showroom.');
              return of(null);
            })
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((cycle) => {
        this.isLoading.set(false);
        this.cycle.set(cycle);
        if (cycle) {
          this.selectedFrameSize.set(cycle.frameSizes[0] ?? 'M');
          this.selectedColor.set(cycle.colors[0] ?? { name: 'Standard', hex: '#111318' });
          this.loadRelated(cycle);
        }
      });
  }

  decrementQty(): void {
    this.quantity.update((q) => Math.max(1, q - 1));
  }

  incrementQty(): void {
    const max = this.cycle()?.stock ?? 1;
    this.quantity.update((q) => Math.min(Math.max(1, max), q + 1));
  }

  addToCart(goToCart = false): void {
    const c = this.cycle();
    if (!c || c.stock === 0) {
      return;
    }
    const color = this.selectedColor() ?? c.colors[0] ?? { name: 'Standard', hex: '#111318' };
    const size = this.selectedFrameSize() || c.frameSizes[0] || 'M';
    this.cartService.addItem(c, size, color.name, color.hex, this.quantity());
    this.notification.success(`Added ${this.quantity()} × ${c.name} (${size}) to cart.`);

    if (goToCart) {
      this.router.navigate(['/cart']);
    }
  }

  onRelatedQuickAdd(cycle: Cycle): void {
    const defaultSize = cycle.frameSizes[0] ?? 'M';
    const defaultColor = cycle.colors[0] ?? { name: 'Standard', hex: '#111318' };
    this.cartService.addItem(cycle, defaultSize, defaultColor.name, defaultColor.hex, 1);
    this.notification.success(`Added ${cycle.name} (${defaultSize}) to your cart.`);
  }

  goToCatalog(): void {
    this.router.navigate(['/cycles']);
  }

  private loadRelated(current: Cycle): void {
    this.cycleService
      .getCycles({ category: current.category })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (list) => {
          this.relatedCycles.set(list.filter((item) => item.id !== current.id).slice(0, 3));
        },
        error: () => this.relatedCycles.set([]),
      });
  }
}
