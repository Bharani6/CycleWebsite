import { DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { StateViewComponent } from '../../../../shared/components/state-view/state-view.component';
import { DashboardOverview } from '../../models/dashboard.model';
import { DashboardService } from '../../services/dashboard.service';
import { ActivityFeedComponent } from '../activity-feed/activity-feed.component';
import { StatCardComponent } from '../stat-card/stat-card.component';

@Component({
  selector: 'app-dashboard-page',
  imports: [
    DatePipe,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    PageHeaderComponent,
    StateViewComponent,
    StatCardComponent,
    ActivityFeedComponent,
  ],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.scss',
})
export class DashboardPageComponent implements OnInit {
  private readonly dashboardService = inject(DashboardService);
  private readonly destroyRef = inject(DestroyRef);

  readonly overview = signal<DashboardOverview | null>(null);
  readonly isLoading = signal<boolean>(true);
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.loadOverview(false);
  }

  refresh(): void {
    this.loadOverview(true);
  }

  private loadOverview(forceRefresh: boolean): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.dashboardService
      .getOverview(forceRefresh)
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (data) => this.overview.set(data),
        error: () => {
          this.errorMessage.set('Unable to load dashboard metrics right now. Please try again.');
        },
      });
  }
}
