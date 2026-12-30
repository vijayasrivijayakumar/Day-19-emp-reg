import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm, NgModel } from '@angular/forms';
import { NotificationService } from '../../services/notification.service';
import { errorText } from '../../validators/custom.validator';
import { PasswordMatchDirective } from '../../validators/password-match.validator';

const empty = () => ({ fullName: '', email: '', phone: '', password: '', confirmPassword: '' });

/** A simple template-driven example, separate from the main employee records. */
@Component({
  selector: 'app-basic-registration',
  imports: [FormsModule, PasswordMatchDirective],
  templateUrl: './basic-registration.html',
})
export class BasicRegistration {
  private readonly notifications = inject(NotificationService);
  model = empty();
  readonly entries = signal<{ fullName: string; email: string; phone: string }[]>([]);

  error(field: NgModel, label: string): string {
    return errorText(field.control, label);
  }

  onSubmit(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      this.notifications.error('Please correct the highlighted fields.');
      return;
    }
    const { fullName, email, phone } = this.model;
    this.entries.update((list) => [...list, { fullName, email, phone }]);
    this.notifications.success('Basic registration submitted.');
    this.reset(form);
  }

  reset(form: NgForm): void {
    this.model = empty();
    form.resetForm(this.model);
  }
}
