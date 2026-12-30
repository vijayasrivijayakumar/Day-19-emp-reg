import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Today (or a date some years back) as yyyy-mm-dd in local time. */
export function isoDate(yearsAgo = 0): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() - yearsAgo);
  return d.toLocaleDateString('en-CA');
}

/** Rejects values that contain only spaces. */
export const notBlank: ValidatorFn = ({ value }) =>
  value && !String(value).trim() ? { blank: true } : null;

/** 10-digit mobile number starting with 6-9. */
export const phoneNumber: ValidatorFn = ({ value }) =>
  value && !/^[6-9]\d{9}$/.test(value) ? { phone: true } : null;

/** Stricter than Validators.email: needs a domain ending such as .com */
export const emailFormat: ValidatorFn = ({ value }) =>
  value && !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(value) ? { email: true } : null;

export const strongPassword: ValidatorFn = ({ value }) =>
  value && !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S+$/.test(value)
    ? { weakPassword: true }
    : null;

export function minimumAge(years: number): ValidatorFn {
  return ({ value }) => (value && value > isoDate(years) ? { minAge: { years } } : null);
}

export const notFutureDate: ValidatorFn = ({ value }) =>
  value && value > isoDate() ? { future: true } : null;

export function uniqueEmail(taken: () => string[]): ValidatorFn {
  return ({ value }: AbstractControl): ValidationErrors | null =>
    value && taken().includes(String(value).toLowerCase()) ? { emailTaken: true } : null;
}

/** Turns the first validation error of a control into a readable message. */
export function errorText(control: AbstractControl | null, label: string): string {
  const e = control?.errors;
  if (!control || !e || !control.touched) return '';
  if (e['required']) return `${label} is required.`;
  if (e['blank']) return `${label} cannot be blank.`;
  if (e['minlength']) return `Use at least ${e['minlength'].requiredLength} characters.`;
  if (e['maxlength']) return `Use no more than ${e['maxlength'].requiredLength} characters.`;
  if (e['min']) return `${label} must be at least ${e['min'].min}.`;
  if (e['max']) return `${label} cannot be more than ${e['max'].max}.`;
  if (e['email']) return 'Enter a valid email, like name@company.com.';
  if (e['emailTaken']) return 'This email is already registered.';
  if (e['phone']) return 'Enter 10 digits starting with 6, 7, 8 or 9.';
  if (e['weakPassword']) return 'Use uppercase, lowercase, a number and a symbol, with no spaces.';
  if (e['minAge']) return `Employee must be at least ${e['minAge'].years} years old.`;
  if (e['future']) return `${label} cannot be in the future.`;
  return `${label} is invalid.`;
}
