import { CurrencyPipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { Cycle } from '../../models/cycle.model';

@Component({
  selector: 'app-cycle-card',
  imports: [CurrencyPipe, RouterLink, MatButtonModule, MatIconModule],
  templateUrl: './cycle-card.component.html',
  styleUrl: './cycle-card.component.scss',
})
export class CycleCardComponent {
  readonly cycle = input.required<Cycle>();
  readonly quickAdd = output<Cycle>();

  readonly discountPercent = computed(() => {
    const c = this.cycle();
    if (c.mrpInr <= c.priceInr) {
      return 0;
    }
    return Math.round(((c.mrpInr - c.priceInr) / c.mrpInr) * 100);
  });

  readonly badgeClass = computed(() => {
    const badge = this.cycle().badge;
    if (!badge) {
      return '';
    }
    const slug = badge.toLowerCase().replace(/\s+/g, '-');
    return slug === 'new-arrival' ? 'cycle-badge cycle-badge--new' : `cycle-badge cycle-badge--${slug}`;
  });

  onQuickAdd(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.quickAdd.emit(this.cycle());
  }
}
