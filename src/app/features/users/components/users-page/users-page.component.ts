import { DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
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
import { UserRole } from '../../../../core/models/auth.model';
import { NotificationService } from '../../../../core/services/notification.service';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
} from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { StateViewComponent } from '../../../../shared/components/state-view/state-view.component';
import { HasRoleDirective } from '../../../../shared/directives/has-role.directive';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';
import {
  USER_ROLES,
  USER_STATUSES,
  User,
  UserQueryParams,
  UserStatus,
} from '../../models/user.model';
import { UserService } from '../../services/user.service';
import {
  UserFormDialogComponent,
  UserFormDialogData,
} from '../user-form-dialog/user-form-dialog.component';

@Component({
  selector: 'app-users-page',
  imports: [
    DatePipe,
    ReactiveFormsModule,
    MatCardModule,
    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatDialogModule,
    PageHeaderComponent,
    StateViewComponent,
    HasRoleDirective,
    InitialsPipe,
  ],
  templateUrl: './users-page.component.html',
  styleUrl: './users-page.component.scss',
})
export class UsersPageComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly dialog = inject(MatDialog);
  private readonly notification = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  readonly displayedColumns: readonly string[] = [
    'user',
    'role',
    'department',
    'status',
    'lastActive',
    'actions',
  ];
  readonly roles: readonly UserRole[] = USER_ROLES;
  readonly statuses: readonly UserStatus[] = USER_STATUSES;
  readonly pageSizeOptions: readonly number[] = [5, 10, 25];

  readonly searchControl = new FormControl<string>('', { nonNullable: true });
  readonly roleControl = new FormControl<UserRole | 'All'>('All', { nonNullable: true });
  readonly statusControl = new FormControl<UserStatus | 'All'>('All', { nonNullable: true });

  private readonly pagination$ = new BehaviorSubject<{ page: number; pageSize: number }>({
    page: 0,
    pageSize: 5,
  });
  private readonly refreshTrigger$ = new BehaviorSubject<number>(0);

  readonly users = signal<readonly User[]>([]);
  readonly totalUsers = signal<number>(0);
  readonly currentPage = signal<number>(0);
  readonly pageSize = signal<number>(5);
  readonly isLoading = signal<boolean>(true);
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    const search$ = this.searchControl.valueChanges.pipe(
      startWith(this.searchControl.value),
      debounceTime(280),
      distinctUntilChanged(),
      tap(() => this.resetPageIfNeeded())
    );

    const role$ = this.roleControl.valueChanges.pipe(
      startWith(this.roleControl.value),
      distinctUntilChanged(),
      tap(() => this.resetPageIfNeeded())
    );

    const status$ = this.statusControl.valueChanges.pipe(
      startWith(this.statusControl.value),
      distinctUntilChanged(),
      tap(() => this.resetPageIfNeeded())
    );

    combineLatest([search$, role$, status$, this.pagination$, this.refreshTrigger$])
      .pipe(
        tap(() => {
          this.isLoading.set(true);
          this.errorMessage.set(null);
        }),
        switchMap(([search, role, status, pagination]) => {
          const query: UserQueryParams = {
            search,
            role,
            status,
            page: pagination.page,
            pageSize: pagination.pageSize,
          };
          return this.userService.getUsers(query).pipe(
            catchError(() => {
              this.errorMessage.set('Could not load users. Please retry.');
              return of(null);
            })
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((response) => {
        this.isLoading.set(false);
        if (response) {
          this.users.set(response.items);
          this.totalUsers.set(response.total);
          this.currentPage.set(response.page);
          this.pageSize.set(response.pageSize);
        }
      });
  }

  onPageChange(event: PageEvent): void {
    this.pagination$.next({ page: event.pageIndex, pageSize: event.pageSize });
  }

  clearFilters(): void {
    this.searchControl.setValue('');
    this.roleControl.setValue('All');
    this.statusControl.setValue('All');
    this.pagination$.next({ page: 0, pageSize: this.pageSize() });
  }

  reload(): void {
    this.refreshTrigger$.next(this.refreshTrigger$.value + 1);
  }

  openCreateDialog(): void {
    const dialogData: UserFormDialogData = { mode: 'create' };
    this.dialog
      .open<UserFormDialogComponent, UserFormDialogData, User>(UserFormDialogComponent, {
        data: dialogData,
        maxWidth: '95vw',
      })
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((created) => {
        if (created) {
          this.notification.success(`${created.name} has been added.`);
          this.reload();
        }
      });
  }

  openEditDialog(user: User): void {
    const dialogData: UserFormDialogData = { mode: 'edit', user };
    this.dialog
      .open<UserFormDialogComponent, UserFormDialogData, User>(UserFormDialogComponent, {
        data: dialogData,
        maxWidth: '95vw',
      })
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((updated) => {
        if (updated) {
          this.notification.success(`${updated.name} has been updated.`);
          this.reload();
        }
      });
  }

  confirmDelete(user: User): void {
    const data: ConfirmDialogData = {
      title: 'Remove team member',
      message: `Are you sure you want to remove ${user.name} (${user.email})? This action cannot be undone.`,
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
        switchMap((confirmed) => {
          if (!confirmed) {
            return of(null);
          }
          return this.userService.deleteUser(user.id).pipe(
            catchError(() => of(null))
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((result) => {
        if (result) {
          this.notification.success(`${user.name} has been removed.`);
          this.reload();
        }
      });
  }

  getStatusClass(status: UserStatus): string {
    return `status-pill status-pill--${status.toLowerCase()}`;
  }

  private resetPageIfNeeded(): void {
    if (this.pagination$.value.page !== 0) {
      this.pagination$.next({ page: 0, pageSize: this.pagination$.value.pageSize });
    }
  }
}
