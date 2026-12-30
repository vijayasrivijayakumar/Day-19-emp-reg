import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DEPARTMENTS, Employee } from '../../models/employee.model';
import { EmployeeService } from '../../services/employee.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-employee-list',
  imports: [RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './employee-list.html',
})
export class EmployeeList {
  private readonly service = inject(EmployeeService);
  private readonly notifications = inject(NotificationService);

  readonly departments = DEPARTMENTS;
  readonly search = signal('');
  readonly department = signal('');
  readonly expanded = signal('');
  readonly pendingDelete = signal<Employee | null>(null);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  readonly employees = this.service.employees;
  readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    return this.employees().filter(
      (e) =>
        (!this.department() || e.professional.department === this.department()) &&
        [e.id, e.personal.fullName, e.personal.email, e.professional.designation]
          .some((text) => text.toLowerCase().includes(term)),
    );
  });
  readonly departmentCount = computed(
    () => new Set(this.employees().map((e) => e.professional.department)).size,
  );
  readonly averageSalary = computed(() => {
    const list = this.employees();
    return list.length
      ? list.reduce((sum, e) => sum + (e.professional.salary ?? 0), 0) / list.length
      : 0;
  });

  toggle(id: string): void {
    this.expanded.update((current) => (current === id ? '' : id));
  }

  askDelete(employee: Employee): void {
    this.pendingDelete.set(employee);
    this.dialog().nativeElement.showModal();
  }

  closeDialog(): void {
    this.dialog().nativeElement.close();
    this.pendingDelete.set(null);
  }

  confirmDelete(): void {
    const employee = this.pendingDelete();
    if (!employee) return;
    if (this.service.delete(employee.id)) {
      this.notifications.success(`${employee.personal.fullName} was deleted.`);
    } else {
      this.notifications.error('Could not delete the record.');
    }
    this.closeDialog();
  }
}
