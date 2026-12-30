import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { errorText, notBlank } from '../../validators/custom.validator';

export function createEducation(fb: FormBuilder): FormGroup {
  return fb.group({
    degree: ['', [Validators.required, notBlank]],
    institution: ['', [Validators.required, notBlank]],
    passingYear: [null, [Validators.required, Validators.pattern(/^\d{4}$/),
      Validators.min(1950), Validators.max(new Date().getFullYear())]],
    percentage: [null, [Validators.required, Validators.min(0), Validators.max(100)]],
  });
}

@Component({
  selector: 'app-education-details',
  imports: [ReactiveFormsModule],
  templateUrl: './education-details.html',
  // Re-check when the parent form resets or marks fields as touched.
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class EducationDetails {
  private readonly fb = inject(FormBuilder);
  readonly entries = input.required<FormArray<FormGroup>>();
  readonly error = errorText;

  add(): void {
    this.entries().push(createEducation(this.fb));
    this.entries().markAsDirty();
  }

  remove(index: number): void {
    this.entries().removeAt(index);
    this.entries().markAsDirty();
  }
}
