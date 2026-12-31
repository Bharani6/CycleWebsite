import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { finalize } from 'rxjs';
import {
  CATEGORY_IMAGE_MAP,
  CYCLE_BRANDS,
  CYCLE_CATEGORIES,
  Cycle,
  CycleCategory,
  CyclePayload,
  WHEEL_SIZES,
} from '../../../storefront/models/cycle.model';
import { CycleService } from '../../../storefront/services/cycle.service';

export interface CycleFormDialogData {
  readonly mode: 'create' | 'edit';
  readonly cycle?: Cycle;
}

@Component({
  selector: 'app-cycle-form-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatButtonModule,
  ],
  templateUrl: './cycle-form-dialog.component.html',
  styleUrl: './cycle-form-dialog.component.scss',
})
export class CycleFormDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly cycleService = inject(CycleService);
  private readonly dialogRef = inject(MatDialogRef<CycleFormDialogComponent, Cycle>);
  readonly data = inject<CycleFormDialogData>(MAT_DIALOG_DATA);

  readonly categories = CYCLE_CATEGORIES;
  readonly brands = CYCLE_BRANDS;
  readonly wheelSizes = WHEEL_SIZES;
  readonly isSaving = signal(false);

  readonly form = this.fb.nonNullable.group({
    name: [this.data.cycle?.name ?? '', [Validators.required, Validators.minLength(3)]],
    brand: [this.data.cycle?.brand ?? 'Trek', Validators.required],
    category: this.fb.nonNullable.control<CycleCategory>(
      this.data.cycle?.category ?? 'Mountain'
    ),
    priceInr: [this.data.cycle?.priceInr ?? 24990, [Validators.required, Validators.min(1000)]],
    mrpInr: [this.data.cycle?.mrpInr ?? 27990, [Validators.required, Validators.min(1000)]],
    stock: [this.data.cycle?.stock ?? 5, [Validators.required, Validators.min(0)]],
    wheelSize: [this.data.cycle?.specs.wheelSize ?? '29"', Validators.required],
    gears: [this.data.cycle?.specs.gears ?? '21-Speed Shimano', Validators.required],
    frameMaterial: [this.data.cycle?.specs.frameMaterial ?? 'Alloy 6061', Validators.required],
    weightKg: [this.data.cycle?.specs.weightKg ?? 13.5, [Validators.required, Validators.min(4)]],
    shortDescription: [
      this.data.cycle?.shortDescription ?? '',
      [Validators.required, Validators.minLength(10)],
    ],
    featured: [this.data.cycle?.featured ?? false],
  });

  submit(): void {
    if (this.form.invalid || this.isSaving()) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const existing = this.data.cycle;
    const payload: CyclePayload = {
      name: v.name,
      brand: v.brand,
      category: v.category,
      priceInr: Number(v.priceInr),
      mrpInr: Math.max(Number(v.mrpInr), Number(v.priceInr)),
      stock: Number(v.stock),
      imageUrl: existing?.imageUrl ?? CATEGORY_IMAGE_MAP[v.category],
      shortDescription: v.shortDescription,
      description: existing?.description ?? v.shortDescription,
      badge: existing?.badge,
      featured: v.featured,
      frameSizes: existing?.frameSizes ?? (v.category === 'Kids' ? ['Kids S', 'Kids M'] : ['S', 'M', 'L']),
      colors: existing?.colors ?? [
        { name: 'Stealth Black', hex: '#18181b' },
        { name: 'Signal Orange', hex: '#ea580c' },
      ],
      specs: {
        frameMaterial: v.frameMaterial,
        gears: v.gears,
        brakes: existing?.specs.brakes ?? 'Dual Disc Brakes',
        suspension: existing?.specs.suspension ?? 'Front Suspension / Rigid Fork',
        wheelSize: v.wheelSize,
        weightKg: Number(v.weightKg),
        warranty: existing?.specs.warranty ?? '2 Yrs Frame / 1 Yr Parts',
      },
    };

    this.isSaving.set(true);
    const request$ =
      this.data.mode === 'edit' && existing
        ? this.cycleService.updateCycle(existing.id, payload)
        : this.cycleService.createCycle(payload);

    request$
      .pipe(finalize(() => this.isSaving.set(false)))
      .subscribe({
        next: (saved) => this.dialogRef.close(saved),
      });
  }
}
