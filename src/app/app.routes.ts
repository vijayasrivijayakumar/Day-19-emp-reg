import { CanDeactivateFn, Routes } from '@angular/router';
import { BasicRegistration } from './components/basic-registration/basic-registration';
import { EmployeeEdit } from './components/employee-edit/employee-edit';
import { EmployeeList } from './components/employee-list/employee-list';
import { EmployeeRegistration } from './components/employee-registration/employee-registration';
import { Welcome } from './components/welcome/welcome';

/** Asks before leaving a page with unsaved form changes. */
const unsavedChanges: CanDeactivateFn<{ canLeave(): boolean }> = (page) => page.canLeave();

export const routes: Routes = [
  { path: '', component: Welcome, title: 'Welcome' },
  { path: 'home', redirectTo: '', pathMatch: 'full' },
  { path: 'employees', component: EmployeeList, title: 'Employees' },
  { path: 'register', component: EmployeeRegistration, title: 'Register employee', canDeactivate: [unsavedChanges] },
  { path: 'employees/:id/edit', component: EmployeeEdit, title: 'Edit employee', canDeactivate: [unsavedChanges] },
  { path: 'basic-registration', component: BasicRegistration, title: 'Basic registration' },
  { path: '**', redirectTo: '' },
];
