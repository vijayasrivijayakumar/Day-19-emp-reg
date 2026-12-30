import { Component, computed, inject, input, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EmployeeService } from '../../services/employee.service';
import { EmployeeForm } from '../employee-form/employee-form';

@Component({
  selector: 'app-employee-edit',
  imports: [EmployeeForm, RouterLink],
  template: `
    @if (employee(); as record) {
      <div class="page-head">
        <h1>Edit employee</h1>
        <p>{{ record.id }} · {{ record.personal.fullName }}</p>
      </div>
      <app-employee-form [employee]="record" />
    } @else {
      <div class="card empty">
        <h1>Employee not found</h1>
        <p>There is no record with the ID {{ id() }}.</p>
        <a class="btn primary" routerLink="/employees">Back to employees</a>
      </div>
    }
  `,
})
export class EmployeeEdit {
  private readonly service = inject(EmployeeService);
  readonly id = input.required<string>(); // from the route
  readonly employee = computed(() => this.service.getById(this.id()));
  private readonly form = viewChild(EmployeeForm);

  canLeave(): boolean {
    return this.form()?.canLeave() ?? true;
  }
}
