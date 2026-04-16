import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-wrapper">
      <div class="auth-card card">
        <div class="auth-header">
          <div class="logo">🌙</div>
          <h1>Welcome back</h1>
          <p>Sign in to your Sleep Tracker</p>
        </div>

        <div *ngIf="error" class="alert alert-error">{{ error }}</div>

        <form (ngSubmit)="onSubmit()" #f="ngForm">
          <div class="form-group">
            <label for="username">Username</label>
            <input
              id="username" name="username" type="text"
              class="form-control" placeholder="your_username"
              [(ngModel)]="username" required #u="ngModel"
            />
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <input
              id="password" name="password" type="password"
              class="form-control" placeholder="••••••••"
              [(ngModel)]="password" required #p="ngModel"
            />
          </div>

          <button type="submit" class="btn btn-primary btn-full" [disabled]="loading || f.invalid">
            <span *ngIf="loading" class="spinner"></span>
            <span>{{ loading ? 'Signing in…' : 'Sign in' }}</span>
          </button>
        </form>

        <p class="auth-footer">
          No account? <a routerLink="/register">Create one</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrapper {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      background: linear-gradient(135deg, #eef2ff 0%, #f8fafc 100%);
    }
    .auth-card { width: 100%; max-width: 400px; padding: 2.5rem; }
    .auth-header { text-align: center; margin-bottom: 2rem; }
    .logo { font-size: 2.5rem; margin-bottom: .5rem; }
    h1 { font-size: 1.5rem; font-weight: 700; color: var(--text); margin-bottom: .25rem; }
    p { color: var(--text-muted); font-size: 14px; }
    .auth-footer { text-align: center; margin-top: 1.25rem; font-size: 14px; color: var(--text-muted); }
  `],
})
export class LoginComponent {
  username = '';
  password = '';
  loading  = false;
  error    = '';

  constructor(private auth: AuthService, private router: Router) {}

  onSubmit(): void {
    this.error   = '';
    this.loading = true;
    this.auth.login(this.username, this.password).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: err => {
        this.loading = false;
        this.error   = err.error?.detail || 'Invalid username or password.';
      },
    });
  }
}
