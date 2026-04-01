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
      <div class="bg-overlay"></div>

      <div class="login-wrap">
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

        <div class="login-footer">
          <a href="https://www.airdistribution.com/" target="_blank" rel="noopener noreferrer" class="footer-link">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/>
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
            </svg>
            www.airdistribution.com
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    /* ── Full-page background ── */
    .login-page {
      min-height: 100vh;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background-image: url('/login-bg.png');
      background-size: cover;
      background-position: center center;
      background-repeat: no-repeat;
    }

    /* dark gradient overlay so the card stays readable */
    .bg-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        135deg,
        rgba(10, 15, 40, 0.72) 0%,
        rgba(10, 20, 60, 0.60) 50%,
        rgba(5, 10, 30, 0.75) 100%
      );
      pointer-events: none;
    }

    /* ── Content wrapper (card + footer) ── */
    .login-wrap {
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
      width: 100%;
      max-width: 420px;
    }

    /* ── Card ── */
    .login-card {
      width: 100%;
      background: rgba(255, 255, 255, 0.96);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-radius: 16px;
      box-shadow:
        0 24px 60px rgba(0, 0, 0, 0.35),
        0 1px 0 rgba(255, 255, 255, 0.15) inset;
      padding: 40px 36px 32px;
      border: 1px solid rgba(255, 255, 255, 0.25);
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
      background: linear-gradient(135deg, #1e40af, #3b82f6);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .logo-name {
      font-size: 1.1rem;
      font-weight: 600;
      color: #111827;
    }

    .login-subtitle {
      font-size: 0.9rem;
      color: #6b7280;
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
        color: #374151;
      }

      input {
        padding: 10px 14px;
        border: 1.5px solid #d1d5db;
        border-radius: 8px;
        font-size: 0.95rem;
        background: #fff;
        color: #111827;
        outline: none;
        transition: border-color 0.18s, box-shadow 0.18s;

        &:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.18);
        }

        &.input-error { border-color: #ef4444; }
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
        color: #9ca3af;
        display: flex;
        align-items: center;

        svg { width: 18px; height: 18px; }
        &:hover { color: #374151; }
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
      background: linear-gradient(135deg, #1e40af, #3b82f6);
      color: #fff;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: opacity 0.18s, transform 0.1s;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 46px;

      &:hover:not(:disabled) { opacity: 0.88; }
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
      border-top: 1px solid #e5e7eb;
      text-align: center;

      p { font-size: 0.78rem; color: #9ca3af; margin: 0; }

      code {
        background: #f3f4f6;
        padding: 1px 5px;
        border-radius: 4px;
        font-size: 0.78rem;
        color: #3b82f6;
      }
    }

    /* ── Footer link ── */
    .login-footer {
      display: flex;
      justify-content: center;
    }

    .footer-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: rgba(255, 255, 255, 0.85);
      font-size: 0.85rem;
      font-weight: 500;
      text-decoration: none;
      transition: color 0.15s;

      svg { width: 14px; height: 14px; flex-shrink: 0; }

      &:hover { color: #93c5fd; text-decoration: underline; }
    }

    .footer-divider {
      color: rgba(255, 255, 255, 0.4);
      font-size: 0.85rem;
    }

    .footer-copy {
      font-size: 0.82rem;
      color: rgba(255, 255, 255, 0.5);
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
  readonly year = new Date().getFullYear();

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
