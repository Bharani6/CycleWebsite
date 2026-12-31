import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { finalize } from 'rxjs';
import { AppError } from '../../../../core/models/app-error.model';
import { UserRole } from '../../../../core/models/auth.model';
import {
  noWhitespaceValidator,
  permissionFormatValidator,
  phoneNumberValidator,
} from '../../../../shared/utils/form-validators.util';
import {
  CreateUserPayload,
  USER_ROLES,
  USER_STATUSES,
  User,
  UserStatus,
} from '../../models/user.model';
import { UserService } from '../../services/user.service';

export interface UserFormDialogData {
  readonly mode: 'create' | 'edit';
  readonly user?: User;
}

interface UserFormControls {
  name: FormControl<string>;
  email: FormControl<string>;
  department: FormControl<string>;
  phone: FormControl<string>;
  role: FormControl<UserRole>;
  status: FormControl<UserStatus>;
  sendWelcomeEmail: FormControl<boolean>;
  permissions: FormArray<FormControl<string>>;
}

@Component({
  selector: 'app-user-form-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './user-form-dialog.component.html',
  styleUrl: './user-form-dialog.component.scss',
})
export class UserFormDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dialogRef = inject(MatDialogRef<UserFormDialogComponent, User>);
  readonly data = inject<UserFormDialogData>(MAT_DIALOG_DATA);

  readonly roles = USER_ROLES;
  readonly statuses = USER_STATUSES;
  readonly isEditMode = this.data.mode === 'edit' && Boolean(this.data.user);

  readonly isSubmitting = signal<boolean>(false);
  readonly submitError = signal<string | null>(null);

  readonly userForm: FormGroup<UserFormControls> = this.buildForm();

  get permissionsArray(): FormArray<FormControl<string>> {
    return this.userForm.controls.permissions;
  }

  get canSubmit(): boolean {
    return this.userForm.valid && !this.isSubmitting();
  }

  addPermission(initialValue = ''): void {
    this.permissionsArray.push(
      this.fb.nonNullable.control(initialValue, [
        Validators.required,
        noWhitespaceValidator(),
        permissionFormatValidator(),
      ])
    );
  }

  removePermission(index: number): void {
    this.permissionsArray.removeAt(index);
    this.permissionsArray.markAsDirty();
  }

  getFieldError(control: FormControl<string>): string {
    if (control.hasError('required') || control.hasError('whitespace')) {
      return 'This field is required.';
    }
    if (control.hasError('minlength')) {
      return 'Must be at least 2 characters.';
    }
    if (control.hasError('email')) {
      return 'Enter a valid email address.';
    }
    if (control.hasError('invalidPhone')) {
      return 'Enter a valid phone number (7–20 digits).';
    }
    if (control.hasError('invalidPermission')) {
      return 'Use scope:action format (e.g., reports:export).';
    }
    return 'Invalid value.';
  }

  onCancel(): void {
    if (this.isSubmitting()) {
      return;
    }
    this.dialogRef.close();
  }

  onSubmit(): void {
    if (this.isSubmitting()) {
      return;
    }

    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    const raw = this.userForm.getRawValue();
    const payload: CreateUserPayload = {
      name: raw.name.trim(),
      email: raw.email.trim(),
      department: raw.department.trim(),
      phone: raw.phone.trim(),
      role: raw.role,
      status: raw.status,
      permissions: raw.permissions
        .map((perm) => perm.trim())
        .filter((perm) => perm.length > 0),
    };

    this.isSubmitting.set(true);
    this.submitError.set(null);

    const request$ =
      this.isEditMode && this.data.user
        ? this.userService.updateUser(this.data.user.id, payload)
        : this.userService.createUser(payload);

    request$
      .pipe(
        finalize(() => this.isSubmitting.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (savedUser) => this.dialogRef.close(savedUser),
        error: (err: unknown) => {
          const message =
            this.isAppError(err)
              ? err.userMessage
              : 'Could not save user details. Please try again.';
          this.submitError.set(message);
        },
      });
  }

  private buildForm(): FormGroup<UserFormControls> {
    const existing = this.data.user;
    const initialPermissions = existing?.permissions.length
      ? existing.permissions.map((perm) =>
          this.fb.nonNullable.control(perm, [
            Validators.required,
            noWhitespaceValidator(),
            permissionFormatValidator(),
          ])
        )
      : [
          this.fb.nonNullable.control('analytics:read', [
            Validators.required,
            noWhitespaceValidator(),
            permissionFormatValidator(),
          ]),
        ];

    return this.fb.group<UserFormControls>({
      name: this.fb.nonNullable.control(existing?.name ?? '', [
        Validators.required,
        noWhitespaceValidator(),
        Validators.minLength(2),
      ]),
      email: this.fb.nonNullable.control(existing?.email ?? '', [
        Validators.required,
        Validators.email,
      ]),
      department: this.fb.nonNullable.control(existing?.department ?? '', [
        Validators.required,
        noWhitespaceValidator(),
      ]),
      phone: this.fb.nonNullable.control(existing?.phone ?? '', [
        Validators.required,
        phoneNumberValidator(),
      ]),
      role: this.fb.nonNullable.control<UserRole>(existing?.role ?? 'Viewer', [
        Validators.required,
      ]),
      status: this.fb.nonNullable.control<UserStatus>(existing?.status ?? 'Pending', [
        Validators.required,
      ]),
      sendWelcomeEmail: this.fb.nonNullable.control<boolean>(!this.isEditMode),
      permissions: this.fb.array<FormControl<string>>(initialPermissions),
    });
  }

  private isAppError(value: unknown): value is AppError {
    return (
      typeof value === 'object' &&
      value !== null &&
      'userMessage' in value &&
      typeof (value as { userMessage: unknown }).userMessage === 'string'
    );
  }
}
