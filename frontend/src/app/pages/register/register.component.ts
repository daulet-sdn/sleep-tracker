import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-wrapper">
      <div class="auth-card card">
        <div class="auth-header">
          <div class="logo">🌙</div>
          <h1>Create account</h1>
          <p>Start tracking your sleep today</p>
        </div>

        <div *ngIf="error" class="alert alert-error">{{ error }}</div>
        <div *ngIf="success" class="alert alert-success">{{ success }}</div>

        <form (ngSubmit)="onSubmit()" #f="ngForm">
          <div class="form-group">
            <label for="username">Username</label>
            <input id="username" name="username" type="text"
              class="form-control" placeholder="your_username"
              [(ngModel)]="form.username" required minlength="3" />
          </div>

          <div class="form-group">
            <label for="email">Email (optional)</label>
            <input id="email" name="email" type="email"
              class="form-control" placeholder="you@example.com"
              [(ngModel)]="form.email" />
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <input id="password" name="password" type="password"
              class="form-control" placeholder="Min. 8 characters"
              [(ngModel)]="form.password" required minlength="8" />
          </div>

          <div class="form-group">
            <label for="confirm">Confirm password</label>
            <input id="confirm" name="confirm" type="password"
              class="form-control" placeholder="Repeat password"
              [(ngModel)]="form.password_confirm" required />
          </div>

          <button type="submit" class="btn btn-primary btn-full" [disabled]="loading || f.invalid">
            <span *ngIf="loading" class="spinner"></span>
            <span>{{ loading ? 'Creating account…' : 'Create account' }}</span>
          </button>
        </form>

        <p class="auth-footer">
          Already have an account? <a routerLink="/login">Sign in</a>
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
    .auth-card { width: 100%; max-width: 420px; padding: 2.5rem; }
    .auth-header { text-align: center; margin-bottom: 2rem; }
    .logo { font-size: 2.5rem; margin-bottom: .5rem; }
    h1 { font-size: 1.5rem; font-weight: 700; color: var(--text); margin-bottom: .25rem; }
    p { color: var(--text-muted); font-size: 14px; }
    .auth-footer { text-align: center; margin-top: 1.25rem; font-size: 14px; color: var(--text-muted); }
  `],
})
export class RegisterComponent {
  form = { username: '', email: '', password: '', password_confirm: '' };
  loading = false;
  error   = '';
  success = '';

  constructor(private auth: AuthService, private router: Router) {}

  onSubmit(): void {
    this.error = this.success = '';
    if (this.form.password !== this.form.password_confirm) {
      this.error = 'Passwords do not match.';
      return;
    }
    this.loading = true;
    this.auth.register(this.form.username, this.form.email, this.form.password, this.form.password_confirm).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: err => {
        this.loading = false;
        const errs = err.error;
        this.error = Object.values(errs).flat().join(' ') || 'Registration failed.';
      },
    });
  }
}
