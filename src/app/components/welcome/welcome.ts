import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EmployeeService } from '../../services/employee.service';

@Component({
  selector: 'app-welcome',
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './welcome.html',
})
export class Welcome {
  private readonly service = inject(EmployeeService);
  readonly employees = this.service.employees;
  readonly departmentCount = computed(
    () => new Set(this.employees().map((e) => e.professional.department)).size,
  );
  readonly averageSalary = computed(() => {
    const list = this.employees();
    return list.length
      ? list.reduce((sum, e) => sum + (e.professional.salary ?? 0), 0) / list.length
      : 0;
  });
}
