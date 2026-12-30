import { Injectable, signal } from '@angular/core';
import { Employee, EmployeeData } from '../models/employee.model';

const STORAGE_KEY = 'employee-management.employees';

const SAMPLE: Employee[] = [
  {
    id: 'EMP1001',
    personal: { fullName: 'Priya Sharma', email: 'priya@company.com', phone: '9876543210', gender: 'Female', dob: '1998-04-12', address: 'Chennai' },
    professional: { department: 'Engineering', designation: 'Software Engineer', employmentType: 'Full-time', salary: 850000, joiningDate: '2023-06-12' },
    education: [{ degree: 'B.E. Computer Science', institution: 'Anna University', passingYear: 2020, percentage: 84 }],
  },
  {
    id: 'EMP1002',
    personal: { fullName: 'Arjun Kumar', email: 'arjun@company.com', phone: '9123456780', gender: 'Male', dob: '1995-11-03', address: 'Bengaluru' },
    professional: { department: 'Finance', designation: 'Financial Analyst', employmentType: 'Full-time', salary: 720000, joiningDate: '2022-01-17' },
    education: [{ degree: 'B.Com', institution: 'Loyola College', passingYear: 2016, percentage: 78 }],
  },
];

/** Single source of truth for employee records, saved in localStorage. */
@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private readonly records = signal<Employee[]>(this.load());
  readonly employees = this.records.asReadonly();

  getById(id: string): Employee | undefined {
    const found = this.records().find((e) => e.id === id);
    return found && structuredClone(found);
  }

  emailsExcept(id?: string): string[] {
    return this.records().filter((e) => e.id !== id).map((e) => e.personal.email.toLowerCase());
  }

  /** Each change returns false if it could not be saved. */
  add(data: EmployeeData): boolean {
    const highest = Math.max(1000, ...this.records().map((e) => Number(e.id.slice(3))));
    return this.save([...this.records(), { id: `EMP${highest + 1}`, ...structuredClone(data) }]);
  }

  update(id: string, data: EmployeeData): boolean {
    if (!this.records().some((e) => e.id === id)) return false;
    return this.save(this.records().map((e) => (e.id === id ? { id, ...structuredClone(data) } : e)));
  }

  delete(id: string): boolean {
    return this.save(this.records().filter((e) => e.id !== id));
  }

  private save(list: Employee[]): boolean {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      return false;
    }
    this.records.set(list);
    return true;
  }

  private load(): Employee[] {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
      return Array.isArray(stored) ? stored : SAMPLE;
    } catch {
      return SAMPLE;
    }
  }
}
