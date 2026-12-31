import { CurrencyPipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import {
  BehaviorSubject,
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
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
} from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { StateViewComponent } from '../../../../shared/components/state-view/state-view.component';
import { CYCLE_CATEGORIES, Cycle, CycleCategory } from '../../../storefront/models/cycle.model';
import { CycleService } from '../../../storefront/services/cycle.service';
import {
  CycleFormDialogComponent,
  CycleFormDialogData,
} from '../cycle-form-dialog/cycle-form-dialog.component';

@Component({
  selector: 'app-inventory-page',
  imports: [
    CurrencyPipe,
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatDialogModule,
    PageHeaderComponent,
    StateViewComponent,
  ],
  templateUrl: './inventory-page.component.html',
  styleUrl: './inventory-page.component.scss',
})
export class InventoryPageComponent implements OnInit {
  private readonly cycleService = inject(CycleService);
  private readonly dialog = inject(MatDialog);
  private readonly notification = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  readonly displayedColumns: readonly string[] = [
    'cycle',
    'category',
    'price',
    'stock',
    'wheel',
    'actions',
  ];
  readonly categories = CYCLE_CATEGORIES;

  readonly searchControl = new FormControl<string>('', { nonNullable: true });
  readonly categoryControl = new FormControl<CycleCategory | 'All'>('All', { nonNullable: true });
  private readonly refreshTrigger$ = new BehaviorSubject<number>(0);

  readonly cycles = signal<readonly Cycle[]>([]);
  readonly isLoading = signal<boolean>(true);
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    combineLatest([
      this.searchControl.valueChanges.pipe(
        startWith(this.searchControl.value),
        debounceTime(240),
        distinctUntilChanged()
      ),
      this.categoryControl.valueChanges.pipe(
        startWith(this.categoryControl.value),
        distinctUntilChanged()
      ),
      this.refreshTrigger$,
    ])
      .pipe(
        tap(() => {
          this.isLoading.set(true);
          this.errorMessage.set(null);
        }),
        switchMap(([search, category]) =>
          this.cycleService.getCycles({ search, category }).pipe(
            catchError(() => {
              this.errorMessage.set('Could not load inventory right now.');
              return of(null);
            })
          )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((list) => {
        this.isLoading.set(false);
        if (list) {
          this.cycles.set(list);
        }
      });
  }

  reload(): void {
    this.refreshTrigger$.next(this.refreshTrigger$.value + 1);
  }

  clearFilters(): void {
    this.searchControl.setValue('');
    this.categoryControl.setValue('All');
  }

  openCreateDialog(): void {
    const data: CycleFormDialogData = { mode: 'create' };
    this.dialog
      .open<CycleFormDialogComponent, CycleFormDialogData, Cycle>(CycleFormDialogComponent, {
        data,
        maxWidth: '95vw',
      })
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((created) => {
        if (created) {
          this.notification.success(`${created.name} added to catalog.`);
          this.reload();
        }
      });
  }

  openEditDialog(cycle: Cycle): void {
    const data: CycleFormDialogData = { mode: 'edit', cycle };
    this.dialog
      .open<CycleFormDialogComponent, CycleFormDialogData, Cycle>(CycleFormDialogComponent, {
        data,
        maxWidth: '95vw',
      })
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((updated) => {
        if (updated) {
          this.notification.success(`${updated.name} updated.`);
          this.reload();
        }
      });
  }

  confirmDelete(cycle: Cycle): void {
    const data: ConfirmDialogData = {
      title: 'Remove cycle from catalog',
      message: `Remove ${cycle.brand} ${cycle.name}? It will no longer appear on the storefront.`,
      confirmLabel: 'Remove',
      cancelLabel: 'Cancel',
      destructive: true,
    };

    this.dialog
      .open<ConfirmDialogComponent, ConfirmDialogData, boolean>(ConfirmDialogComponent, {
        data,
        maxWidth: '420px',
      })
      .afterClosed()
      .pipe(
        switchMap((confirmed) =>
          confirmed ? this.cycleService.deleteCycle(cycle.id).pipe(catchError(() => of(null))) : of(null)
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((res) => {
        if (res) {
          this.notification.success(`${cycle.name} removed.`);
          this.reload();
        }
      });
  }

  getStockClass(stock: number): string {
    if (stock === 0) {
      return 'status-pill status-pill--danger';
    }
    if (stock <= 5) {
      return 'status-pill status-pill--warning';
    }
    return 'status-pill status-pill--success';
  }
}
