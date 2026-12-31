import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

export type ViewStateMode = 'loading' | 'empty' | 'error';

@Component({
  selector: 'app-state-view',
  imports: [MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './state-view.component.html',
  styleUrl: './state-view.component.scss',
})
export class StateViewComponent {
  readonly mode = input.required<ViewStateMode>();
  readonly title = input<string>('');
  readonly message = input<string>('');
  readonly icon = input<string>('inbox');
  readonly actionLabel = input<string>('');
  readonly actionClicked = output<void>();

  onAction(): void {
    this.actionClicked.emit();
  }
}
