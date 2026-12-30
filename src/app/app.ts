import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NotificationService } from './services/notification.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="topbar">
      <a class="brand" routerLink="/"><span>EM</span><span class="brand-copy"><b>Employee Management</b><small>People operations workspace</small></span></a>
      <nav>
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Home</a>
        <a routerLink="/employees" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Employees</a>
        <a routerLink="/register" routerLinkActive="active">Register</a>
        <a routerLink="/basic-registration" routerLinkActive="active">Basic form</a>
      </nav>
    </header>

    <main><router-outlet /></main>

    <div class="toasts" aria-live="polite">
      @for (toast of notifications.toasts(); track toast.id) {
        <div class="toast" [class.error]="toast.type === 'error'" animate.leave="toast-out">
          <span>{{ toast.type === 'error' ? '!' : '✓' }}</span> {{ toast.text }}
          <button type="button" aria-label="Dismiss" (click)="notifications.dismiss(toast.id)">×</button>
        </div>
      }
    </div>
  `,
})
export class App {
  readonly notifications = inject(NotificationService);
}
