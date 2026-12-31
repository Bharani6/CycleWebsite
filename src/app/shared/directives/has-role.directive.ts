import { Directive, TemplateRef, ViewContainerRef, effect, inject, input } from '@angular/core';
import { UserRole } from '../../core/models/auth.model';
import { AuthService } from '../../core/services/auth.service';

@Directive({
  selector: '[appHasRole]',
})
export class HasRoleDirective {
  private readonly templateRef = inject(TemplateRef<unknown>);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly authService = inject(AuthService);

  readonly appHasRole = input.required<readonly UserRole[]>();

  private hasRendered = false;

  constructor() {
    effect(() => {
      const allowed = this.authService.hasRole(this.appHasRole());

      if (allowed && !this.hasRendered) {
        this.viewContainer.createEmbeddedView(this.templateRef);
        this.hasRendered = true;
      } else if (!allowed && this.hasRendered) {
        this.viewContainer.clear();
        this.hasRendered = false;
      }
    });
  }
}
