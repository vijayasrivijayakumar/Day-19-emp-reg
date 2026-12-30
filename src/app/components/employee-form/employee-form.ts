import { ChangeDetectionStrategy, Component, ElementRef, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DEPARTMENTS, EMPLOYMENT_TYPES, Employee, EmployeeData, GENDERS } from '../../models/employee.model';
import { EmployeeService } from '../../services/employee.service';
import { NotificationService } from '../../services/notification.service';
import {
  emailFormat, errorText, isoDate, minimumAge, notBlank, notFutureDate,
  phoneNumber, strongPassword, uniqueEmail,
} from '../../validators/custom.validator';
import { passwordMatch } from '../../validators/password-match.validator';
import { EducationDetails, createEducation } from '../education-details/education-details';

/** The reactive form shared by the Register and Edit pages. */
@Component({
  selector: 'app-employee-form',
  imports: [ReactiveFormsModule, EducationDetails],
  templateUrl: './employee-form.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class EmployeeForm implements OnInit {
  /** Leave empty to register; pass a record to edit it. */
  readonly employee = input<Employee>();

  private readonly fb = inject(FormBuilder);
  private readonly service = inject(EmployeeService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly departments = DEPARTMENTS;
  readonly types = EMPLOYMENT_TYPES;
  readonly genders = GENDERS;
  readonly today = isoDate();
  readonly latestDob = isoDate(18);
  readonly error = errorText;
  readonly step = signal(0);
  readonly direction = signal<'forward' | 'back'>('forward');
  private saved = false;

  readonly form = this.fb.nonNullable.group({
    personal: this.fb.nonNullable.group({
      fullName: ['', [Validators.required, notBlank, Validators.minLength(3), Validators.maxLength(50)]],
      email: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          emailFormat,
          uniqueEmail(() => this.service.emailsExcept(this.employee()?.id)),
        ],
      }),
      phone: ['', [Validators.required, phoneNumber]],
      gender: ['', Validators.required],
      dob: ['', [Validators.required, minimumAge(18)]],
      address: ['', [Validators.required, notBlank, Validators.maxLength(120)]],
    }),
    professional: this.fb.nonNullable.group({
      department: ['', Validators.required],
      designation: ['', [Validators.required, notBlank]],
      employmentType: ['', Validators.required],
      salary: [null as number | null, [Validators.required, Validators.min(100000), Validators.max(10000000)]],
      joiningDate: ['', [Validators.required, notFutureDate]],
    }),
    education: this.fb.array([createEducation(this.fb)]),
    account: this.fb.nonNullable.group(
      {
        password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(20), strongPassword]],
        confirmPassword: ['', Validators.required],
      },
      { validators: passwordMatch },
    ),
  });

  get isEdit(): boolean {
    return !!this.employee();
  }

  get steps(): string[] {
    const steps = ['Personal', 'Professional', 'Education'];
    return this.isEdit ? steps : [...steps, 'Account'];
  }

  ngOnInit(): void {
    if (this.isEdit) {
      this.form.controls.account.disable(); // passwords are only set at registration
      this.fill(this.employee()!);
    }
  }

  private group(index: number) {
    const c = this.form.controls;
    return [c.personal, c.professional, c.education, c.account][index];
  }

  stepInvalid(index: number): boolean {
    const group = this.group(index);
    return group.touched && group.invalid;
  }

  goTo(index: number): void {
    // Going back is always allowed. Going forward needs the earlier steps to be valid.
    if (!this.isEdit) {
      for (let i = 0; i < index; i++) {
        if (this.group(i).invalid) {
          this.showErrors(i);
          return;
        }
      }
    }
    this.direction.set(index > this.step() ? 'forward' : 'back');
    this.step.set(index);
  }

  previousStep(): void {
    if (this.step() === 0) return;
    this.direction.set('back');
    this.step.update((current) => current - 1);
  }

  private showErrors(index: number): void {
    this.group(index).markAllAsTouched();
    this.step.set(index);
    // Wait for the step to become visible before moving the cursor.
    setTimeout(() =>
      this.host.nativeElement
        .querySelector<HTMLElement>('.step:not([hidden]) :is(input, select, textarea).ng-invalid')
        ?.focus(),
    );
  }

  onSubmit(): void {
    // Pressing Enter on an earlier step means "Next".
    if (this.step() < this.steps.length - 1 && !this.isEdit) {
      this.goTo(this.step() + 1);
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.showErrors(this.steps.findIndex((_, i) => this.group(i).invalid));
      this.notifications.error('Please correct the highlighted fields.');
      return;
    }

    // The password is checked but deliberately not stored.
    const { personal, professional, education } = this.form.getRawValue();
    const data = { personal, professional, education } as EmployeeData;
    const id = this.employee()?.id;
    const ok = id ? this.service.update(id, data) : this.service.add(data);

    if (!ok) {
      this.notifications.error('Could not save. Check that browser storage is allowed.');
      return;
    }
    this.saved = true;
    this.notifications.success(`${personal.fullName} was ${id ? 'updated' : 'registered'} successfully.`);
    this.router.navigate(['/employees']);
  }

  /** Register: clear the form. Edit: go back to the saved values. */
  onReset(): void {
    if (this.isEdit) {
      this.fill(this.employee()!);
    } else {
      this.setEducationRows(1);
      this.form.reset();
      this.step.set(0);
    }
  }

  private setEducationRows(count: number): void {
    const list = this.form.controls.education;
    list.clear();
    for (let i = 0; i < count; i++) list.push(createEducation(this.fb));
  }

  private fill({ personal, professional, education }: Employee): void {
    this.setEducationRows(education.length); // one row per saved qualification
    this.form.patchValue({ personal, professional, education });
    this.form.markAsPristine();
    this.form.markAsUntouched();
  }

  canLeave(): boolean {
    return this.saved || !this.form.dirty || confirm('Leave without saving your changes?');
  }
}
