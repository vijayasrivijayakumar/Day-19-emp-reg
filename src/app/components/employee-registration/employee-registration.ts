import { Component, viewChild } from '@angular/core';
import { EmployeeForm } from '../employee-form/employee-form';

@Component({
  selector: 'app-employee-registration',
  imports: [EmployeeForm],
  template: `
    <div class="page-head">
      <h1>Register employee</h1>
      <p>Complete the four steps to add a new team member.</p>
    </div>
    <app-employee-form />
  `,
})
export class EmployeeRegistration {
  private readonly form = viewChild.required(EmployeeForm);

  canLeave(): boolean {
    return this.form().canLeave();
  }
}
