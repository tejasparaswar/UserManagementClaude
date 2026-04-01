import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-page">
      <div class="login-card">
        <div class="login-header">
          <div class="login-logo">
            <span class="logo-adti">ADTI</span>
            <span class="logo-name">User Management</span>
          </div>
          <p class="login-subtitle">Sign in to your account</p>
        </div>

        <form class="login-form" (ngSubmit)="onSubmit()" #f="ngForm">
          <div class="form-group">
            <label for="username">Username</label>
            <input
              id="username"
              type="text"
              name="username"
              [(ngModel)]="username"
              required
              autocomplete="username"
              placeholder="Enter username"
              [class.input-error]="error"
            />
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <div class="password-wrapper">
              <input
                id="password"
                [type]="showPassword ? 'text' : 'password'"
                name="password"
                [(ngModel)]="password"
                required
                autocomplete="current-password"
                placeholder="Enter password"
                [class.input-error]="error"
              />
              <button type="button" class="toggle-pw" (click)="showPassword = !showPassword" tabindex="-1">
                <svg *ngIf="!showPassword" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                </svg>
                <svg *ngIf="showPassword" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
              </button>
            </div>
          </div>

          <div class="error-msg" *ngIf="error">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            Invalid username or password.
          </div>

          <button type="submit" class="btn-login" [disabled]="loading">
            <span *ngIf="!loading">Sign In</span>
            <span *ngIf="loading" class="spinner"></span>
          </button>
        </form>

        <div class="login-hint">
          <p>Available accounts: <code>admin</code>, <code>analyst</code>, <code>it</code></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--bg-page, #f3f4f6);
      padding: 24px;
    }

    .login-card {
      width: 100%;
      max-width: 400px;
      background: var(--surface, #fff);
      border-radius: 16px;
      box-shadow: 0 8px 40px rgba(0,0,0,0.12), 0 1px 3px rgba(0,0,0,0.08);
      padding: 40px 36px 32px;
    }

    .login-header { text-align: center; margin-bottom: 32px; }

    .login-logo {
      display: flex;
      align-items: baseline;
      justify-content: center;
      gap: 8px;
      margin-bottom: 6px;
    }

    .logo-adti {
      font-size: 2rem;
      font-weight: 800;
      letter-spacing: 0.12em;
      background: var(--logo-gradient, linear-gradient(135deg, #6366f1, #8b5cf6));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .logo-name {
      font-size: 1.1rem;
      font-weight: 600;
      color: var(--text-heading, #111827);
    }

    .login-subtitle {
      font-size: 0.9rem;
      color: var(--text-secondary, #6b7280);
      margin: 4px 0 0;
    }

    .login-form { display: flex; flex-direction: column; gap: 18px; }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 6px;

      label {
        font-size: 0.85rem;
        font-weight: 600;
        color: var(--text-heading, #374151);
      }

      input {
        padding: 10px 14px;
        border: 1.5px solid var(--border-color, #d1d5db);
        border-radius: 8px;
        font-size: 0.95rem;
        background: var(--input-bg, #fff);
        color: var(--text-heading, #111827);
        outline: none;
        transition: border-color 0.18s, box-shadow 0.18s;

        &:focus {
          border-color: var(--primary, #6366f1);
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
        }

        &.input-error {
          border-color: #ef4444;
        }
      }
    }

    .password-wrapper {
      position: relative;

      input { width: 100%; box-sizing: border-box; padding-right: 42px; }

      .toggle-pw {
        position: absolute;
        right: 10px;
        top: 50%;
        transform: translateY(-50%);
        background: none;
        border: none;
        cursor: pointer;
        padding: 0;
        color: var(--text-secondary, #9ca3af);
        display: flex;
        align-items: center;

        svg { width: 18px; height: 18px; }

        &:hover { color: var(--text-heading, #374151); }
      }
    }

    .error-msg {
      display: flex;
      align-items: center;
      gap: 7px;
      background: #fef2f2;
      color: #b91c1c;
      border: 1px solid #fecaca;
      border-radius: 8px;
      padding: 10px 14px;
      font-size: 0.85rem;

      svg { width: 16px; height: 16px; flex-shrink: 0; }
    }

    .btn-login {
      margin-top: 4px;
      padding: 12px;
      background: var(--primary, #6366f1);
      color: #fff;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.18s, transform 0.1s;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 46px;

      &:hover:not(:disabled) { background: var(--primary-hover, #4f46e5); }
      &:active:not(:disabled) { transform: scale(0.98); }
      &:disabled { opacity: 0.65; cursor: default; }
    }

    .spinner {
      width: 20px;
      height: 20px;
      border: 2px solid rgba(255,255,255,0.4);
      border-top-color: #fff;
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
    }

    @keyframes spin { to { transform: rotate(360deg); } }

    .login-hint {
      margin-top: 24px;
      padding-top: 16px;
      border-top: 1px solid var(--border-color, #e5e7eb);
      text-align: center;

      p {
        font-size: 0.78rem;
        color: var(--text-secondary, #9ca3af);
        margin: 0;
      }

      code {
        background: var(--surface-alt, #f3f4f6);
        padding: 1px 5px;
        border-radius: 4px;
        font-size: 0.78rem;
        color: var(--primary, #6366f1);
      }
    }
  `]
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  username = '';
  password = '';
  error = false;
  loading = false;
  showPassword = false;

  onSubmit(): void {
    this.error = false;
    this.loading = true;
    setTimeout(() => {
      const ok = this.auth.login(this.username, this.password);
      if (ok) {
        this.router.navigate(['/users']);
      } else {
        this.error = true;
      }
      this.loading = false;
    }, 400);
  }
}
