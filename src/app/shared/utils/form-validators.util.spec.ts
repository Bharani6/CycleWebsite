import { FormControl } from '@angular/forms';
import {
  noWhitespaceValidator,
  permissionFormatValidator,
  phoneNumberValidator,
} from './form-validators.util';

describe('form-validators.util', () => {
  it('flags whitespace-only text', () => {
    const validator = noWhitespaceValidator();
    expect(validator(new FormControl('   '))).toEqual({ whitespace: true });
    expect(validator(new FormControl('Valid'))).toBeNull();
  });

  it('validates phone numbers', () => {
    const validator = phoneNumberValidator();
    expect(validator(new FormControl('+1 415 555 0192'))).toBeNull();
    expect(validator(new FormControl('abc'))).toEqual({ invalidPhone: true });
  });

  it('validates scope:action permission format', () => {
    const validator = permissionFormatValidator();
    expect(validator(new FormControl('reports:export'))).toBeNull();
    expect(validator(new FormControl('invalid'))).toEqual({ invalidPermission: true });
  });
});
