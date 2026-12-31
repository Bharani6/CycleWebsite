import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router } from '@angular/router';
import {
  catchError,
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  of,
  startWith,
  switchMap,
  tap,
} from 'rxjs';
import { NotificationService } from '../../../../core/services/notification.service';
import { StateViewComponent } from '../../../../shared/components/state-view/state-view.component';
import {
  CYCLE_BRANDS,
  CYCLE_CATEGORIES,
  Cycle,
  CycleCategory,
  CycleSortOption,
  FRAME_SIZES,
  WHEEL_SIZES,
} from '../../models/cycle.model';
import { CartService } from '../../services/cart.service';
import { CycleService } from '../../services/cycle.service';
import { CycleCardComponent } from '../cycle-card/cycle-card.component';

interface PricePreset {
  readonly label: string;
  readonly value: number;
}

const PRICE_PRESETS: readonly PricePreset[] = [
  { label: 'Any budget', value: 0 },
  { label: 'Under ₹15,000', value: 15000 },
  { label: 'Under ₹25,000', value: 25000 },
  { label: 'Under ₹40,000', value: 40000 },
  { label: 'Under ₹70,000', value: 70000 },
];

@Component({
  selector: 'app-catalog-page',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    CycleCardComponent,
    StateViewComponent,
  ],
  templateUrl: './catalog-page.component.html',
  styleUrl: './catalog-page.component.scss',
})
export class CatalogPageComponent implements OnInit {
  private readonly cycleService = inject(CycleService);
  private readonly cartService = inject(CartService);
  private readonly notification = inject(NotificationService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly categories: readonly CycleCategory[] = CYCLE_CATEGORIES;
  readonly brands: readonly string[] = CYCLE_BRANDS;
  readonly wheelSizes: readonly string[] = WHEEL_SIZES;
  readonly frameSizes: readonly string[] = FRAME_SIZES;
  readonly pricePresets: readonly PricePreset[] = PRICE_PRESETS;

  readonly searchControl = new FormControl<string>('', { nonNullable: true });
  readonly categoryControl = new FormControl<CycleCategory | 'All'>('All', { nonNullable: true });
  readonly brandControl = new FormControl<string>('All', { nonNullable: true });
  readonly wheelControl = new FormControl<string>('All', { nonNullable: true });
  readonly frameControl = new FormControl<string>('All', { nonNullable: true });
  readonly maxPriceControl = new FormControl<number>(0, { nonNullable: true });
  readonly inStockControl = new FormControl<boolean>(false, { nonNullable: true });
  readonly sortControl = new FormControl<CycleSortOption>('featured', { nonNullable: true });

  readonly cycles = signal<readonly Cycle[]>([]);
  readonly isLoading = signal<boolean>(true);
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    // Sync category & brand query params into filter controls
    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const category = params.get('category');
        if (category && this.categories.includes(category as CycleCategory)) {
          if (this.categoryControl.value !== category) {
            this.categoryControl.setValue(category as CycleCategory, { emitEvent: true });
          }
        } else if (!category && this.categoryControl.value !== 'All') {
          this.categoryControl.setValue('All', { emitEvent: true });
        }

        const brand = params.get('brand');
        if (brand && this.brands.includes(brand)) {
          if (this.brandControl.value !== brand) {
            this.brandControl.setValue(brand, { emitEvent: true });
          }
        } else if (!brand && this.brandControl.value !== 'All') {
          this.brandControl.setValue('All', { emitEvent: true });
        }
      });

    combineLatest([
      this.searchControl.valueChanges.pipe(
        startWith(this.searchControl.value),
        debounceTime(240),
        distinctUntilChanged()
      ),
      this.categoryControl.valueChanges.pipe(startWith(this.categoryControl.value), distinctUntilChanged()),
      this.brandControl.valueChanges.pipe(startWith(this.brandControl.value), distinctUntilChanged()),
      this.wheelControl.valueChanges.pipe(startWith(this.wheelControl.value), distinctUntilChanged()),
      this.frameControl.valueChanges.pipe(startWith(this.frameControl.value), distinctUntilChanged()),
      this.maxPriceControl.valueChanges.pipe(startWith(this.maxPriceControl.value), distinctUntilChanged()),
      this.inStockControl.valueChanges.pipe(startWith(this.inStockControl.value), distinctUntilChanged()),
      this.sortControl.valueChanges.pipe(startWith(this.sortControl.value), distinctUntilChanged()),
    ])
      .pipe(
        tap(() => {
          this.isLoading.set(true);
          this.errorMessage.set(null);
        }),
        switchMap(([search, category, brand, wheelSize, frameSize, maxPrice, inStockOnly, sort]) =>
          this.cycleService
            .getCycles({
              search,
              category,
              brand,
              wheelSize,
              frameSize,
              maxPrice: maxPrice > 0 ? maxPrice : null,
              inStockOnly,
              sort,
            })
            .pipe(
              catchError(() => {
                this.errorMessage.set('Unable to load cycles. Please retry.');
                return of(null);
              })
            )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((result) => {
        this.isLoading.set(false);
        if (result) {
          this.cycles.set(result);
        }
      });
  }

  selectCategory(category: CycleCategory | 'All'): void {
    this.categoryControl.setValue(category);
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { category: category === 'All' ? null : category },
      queryParamsHandling: 'merge',
    });
  }

  clearFilters(): void {
    this.searchControl.setValue('');
    this.brandControl.setValue('All');
    this.wheelControl.setValue('All');
    this.frameControl.setValue('All');
    this.maxPriceControl.setValue(0);
    this.inStockControl.setValue(false);
    this.sortControl.setValue('featured');
    this.selectCategory('All');
  }

  onQuickAdd(cycle: Cycle): void {
    const defaultSize = cycle.frameSizes[0] ?? 'M';
    const defaultColor = cycle.colors[0] ?? { name: 'Standard', hex: '#111318' };
    this.cartService.addItem(cycle, defaultSize, defaultColor.name, defaultColor.hex, 1);
    this.notification.success(`Added ${cycle.name} (${defaultSize}) to your cart.`);
  }
}
