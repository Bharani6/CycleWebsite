import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function noWhitespaceValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (typeof value !== 'string') {
      return null;
    }
    if (value.length > 0 && value.trim().length === 0) {
      return { whitespace: true };
    }
    return null;
  };
}

export function phoneNumberValidator(): ValidatorFn {
  const pattern = /^\+?[\d\s\-()]{7,20}$/;
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (typeof value !== 'string' || value.trim().length === 0) {
      return null;
    }
    return pattern.test(value.trim()) ? null : { invalidPhone: true };
  };
}

export function permissionFormatValidator(): ValidatorFn {
  const pattern = /^[a-z]+:[a-z]+$/;
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (typeof value !== 'string' || value.trim().length === 0) {
      return null;
    }
    return pattern.test(value.trim()) ? null : { invalidPermission: true };
  };
}
