import { Component, inject } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ThemeService } from './core/services/theme.service';
import { AuthService } from './core/services/auth.service';
import { SidenavComponent } from './shared/components/sidenav/sidenav.component';
import { filter } from 'rxjs/operators';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, SidenavComponent, CommonModule],
  template: `
    <ng-container *ngIf="isLoginPage(); else appLayout">
      <router-outlet />
    </ng-container>

    <ng-template #appLayout>
      <header class="app-header">
        <div class="header-shimmer"></div>
        <div class="header-inner">
          <span class="logo">
            <span class="logo-divider"></span>
            <span class="logo-text">
              <span class="logo-adti">ADTI</span>
              <span class="logo-name">User Management</span>
            </span>
          </span>

          <div class="header-right">
            <div class="user-info" *ngIf="auth.user() as u">
              <span class="user-badge" [class]="'role-' + u.role.toLowerCase()">{{ u.role }}</span>
              <span class="user-name">{{ u.displayName }}</span>
            </div>

            <div class="theme-toggle" (click)="theme.toggle()" title="Toggle theme">
              <span class="toggle-option" [class.active]="theme.current === 'color'">Color</span>
              <span class="toggle-track">
                <span class="toggle-thumb" [class.shifted]="theme.current === 'bw'"></span>
              </span>
              <span class="toggle-option" [class.active]="theme.current === 'bw'">B&amp;W</span>
            </div>

            <button class="btn-logout" (click)="auth.logout()" title="Sign out">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              Sign Out
            </button>
          </div>
        </div>
      </header>
      <div class="app-body">
        <app-sidenav />
        <main class="app-main">
          <router-outlet />
        </main>
      </div>
    </ng-template>
  `,
  styles: [`
    @keyframes shimmer {
      0%   { transform: translateX(-100%); }
      100% { transform: translateX(250%); }
    }

    .app-header {
      background: var(--header-bg);
      color: #fff;
      padding: 0 32px;
      height: 68px;
      display: flex;
      align-items: center;
      position: relative;
      overflow: hidden;
      box-shadow: 0 4px 24px rgba(0,0,0,0.45), 0 1px 0 rgba(255,255,255,0.06) inset;
      transition: background 0.3s;
    }

    .header-shimmer {
      position: absolute;
      top: 0; left: 0;
      width: 40%;
      height: 100%;
      background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.07) 50%, transparent 100%);
      animation: shimmer 5s ease-in-out infinite;
      pointer-events: none;
    }

    .header-inner {
      width: 100%;
      position: relative;
      z-index: 1;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .logo {
      display: inline-flex;
      align-items: center;
      gap: 14px;
      font-family: 'Poppins', sans-serif;
      text-decoration: none;
    }

    .logo-divider {
      display: block;
      width: 1px;
      height: 32px;
      background: linear-gradient(to bottom, transparent, rgba(255,255,255,0.25), transparent);
    }

    .logo-text {
      display: flex;
      align-items: baseline;
      gap: 8px;
    }

    .logo-adti {
      font-size: 1.45rem;
      font-weight: 800;
      letter-spacing: 0.12em;
      background: var(--logo-gradient);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      filter: var(--logo-adti-glow);
    }

    .logo-name {
      font-size: 1.15rem;
      font-weight: 600;
      letter-spacing: 0.03em;
      color: var(--logo-name-color);
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .user-badge {
      display: inline-block;
      padding: 2px 10px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      background: rgba(255,255,255,0.18);
      color: #fff;

      &.role-admin   { background: rgba(139,92,246,0.55); }
      &.role-analyst { background: rgba(59,130,246,0.55); }
      &.role-it      { background: rgba(16,185,129,0.55); }
    }

    .user-name {
      font-size: 0.88rem;
      font-weight: 500;
      color: rgba(255,255,255,0.9);
    }

    .theme-toggle {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      user-select: none;
    }

    .toggle-option {
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: rgba(255, 255, 255, 0.4);
      transition: color 0.2s;

      &.active { color: rgba(255, 255, 255, 0.95); }
    }

    .toggle-track {
      position: relative;
      width: 38px;
      height: 20px;
      background: rgba(255, 255, 255, 0.18);
      border: 1px solid rgba(255, 255, 255, 0.28);
      border-radius: 10px;
      transition: background 0.25s;

      &:hover { background: rgba(255, 255, 255, 0.28); }
    }

    .toggle-thumb {
      position: absolute;
      top: 2px;
      left: 2px;
      width: 14px;
      height: 14px;
      background: #fff;
      border-radius: 50%;
      transition: transform 0.25s ease;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);

      &.shifted { transform: translateX(18px); }
    }

    .btn-logout {
      display: flex;
      align-items: center;
      gap: 6px;
      background: rgba(255,255,255,0.12);
      color: rgba(255,255,255,0.9);
      border: 1px solid rgba(255,255,255,0.2);
      border-radius: 7px;
      padding: 6px 13px;
      font-size: 0.82rem;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.18s;

      svg { width: 15px; height: 15px; }

      &:hover { background: rgba(255,255,255,0.22); }
    }

    .app-body {
      display: flex;
      flex: 1;
      min-height: calc(100vh - 68px);
      background: var(--bg-page);
    }

    .app-main {
      flex: 1;
      padding: 32px 28px;
      overflow: auto;
      min-width: 0;
    }
  `]
})
export class AppComponent {
  readonly theme = inject(ThemeService);
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      map(e => (e as NavigationEnd).urlAfterRedirects)
    ),
    { initialValue: this.router.url }
  );

  isLoginPage(): boolean {
    return this.currentUrl().startsWith('/login');
  }
}
