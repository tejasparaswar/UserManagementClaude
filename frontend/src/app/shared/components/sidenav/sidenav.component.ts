import { Component, inject, signal, computed } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

interface NavItem {
  label: string;
  route: string;
  icon: string;
  adminOnly?: boolean;
}

const ALL_NAV_ITEMS: NavItem[] = [
  {
    label: 'Users',
    route: '/users',
    icon: `<svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`
  },
  {
    label: 'Inactive Users',
    route: '/users/inactive',
    icon: `<svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="18" y1="8" x2="23" y2="13"/><line x1="23" y1="8" x2="18" y2="13"/></svg>`
  },
  {
    label: 'User Docs',
    route: '/user-docs',
    adminOnly: true,
    icon: `<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="15" y2="17"/></svg>`
  },
  {
    label: 'Roles',
    route: '/roles',
    adminOnly: true,
    icon: `<svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`
  },
  {
    label: 'Departments',
    route: '/departments',
    adminOnly: true,
    icon: `<svg viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><line x1="12" y1="12" x2="12" y2="16"/><line x1="10" y1="14" x2="14" y2="14"/></svg>`
  }
];

@Component({
  selector: 'app-sidenav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <nav class="sidenav" [class.collapsed]="collapsed()">
      <!-- Toggle button -->
      <button class="toggle-btn" (click)="toggle()" [title]="collapsed() ? 'Expand sidebar' : 'Collapse sidebar'">
        <svg class="toggle-icon" [class.flipped]="collapsed()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="3" y1="12" x2="21" y2="12"/>
          <line x1="3" y1="6"  x2="21" y2="6"/>
          <line x1="3" y1="18" x2="21" y2="18"/>
        </svg>
      </button>

      <div class="nav-section">
        <span class="section-label" *ngIf="!collapsed()">MENU</span>
        <ul class="nav-list">
          <li *ngFor="let item of navItems()">
            <a
              class="nav-item"
              [routerLink]="item.route"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: true }"
              [title]="collapsed() ? item.label : ''"
            >
              <span class="nav-icon" *ngIf="!collapsed()" [innerHTML]="item.icon"></span>
              <span class="nav-initial" *ngIf="collapsed()">{{ item.label.charAt(0) }}</span>
              <span class="nav-label" *ngIf="!collapsed()">{{ item.label }}</span>
            </a>
          </li>
        </ul>
      </div>
    </nav>
  `,
  styles: [`
    :host {
      display: block;
      flex-shrink: 0;
    }

    .sidenav {
      width: 220px;
      min-height: 100%;
      background: var(--sidebar-bg);
      border-right: 1px solid var(--sidebar-border);
      display: flex;
      flex-direction: column;
      transition: width 0.28s cubic-bezier(0.4, 0, 0.2, 1);
      overflow: hidden;
    }

    .sidenav.collapsed {
      width: 56px;
    }

    /* ── Toggle button ── */
    .toggle-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 14px 10px 6px;
      width: 36px;
      height: 36px;
      border: none;
      border-radius: 8px;
      background: var(--sidebar-toggle-bg);
      color: var(--sidebar-text);
      cursor: pointer;
      transition: background 0.2s, color 0.2s;
      flex-shrink: 0;

      &:hover {
        background: var(--sidebar-toggle-hover);
        color: var(--sidebar-text-active);
      }
    }

    .toggle-icon {
      width: 18px;
      height: 18px;
      transition: transform 0.28s cubic-bezier(0.4, 0, 0.2, 1);

      &.flipped { transform: rotate(90deg); }
    }

    /* ── Navigation section ── */
    .nav-section {
      display: flex;
      flex-direction: column;
      padding: 12px 0 8px;
      flex: 1;
    }

    .section-label {
      font-size: 0.6rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      color: var(--sidebar-section-text);
      padding: 0 18px 6px;
      white-space: nowrap;
    }

    .nav-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    /* ── Nav item ── */
    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 14px 10px 16px;
      margin: 0 8px;
      border-radius: 8px;
      text-decoration: none;
      color: var(--sidebar-text);
      font-size: 0.875rem;
      font-weight: 500;
      letter-spacing: 0.01em;
      white-space: nowrap;
      transition: background 0.18s, color 0.18s, border-color 0.18s;
      border-left: 3px solid transparent;
      position: relative;

      &:hover {
        background: var(--sidebar-item-hover-bg);
        color: var(--sidebar-text-active);
      }

      &.active {
        background: var(--sidebar-item-active-bg);
        color: var(--sidebar-text-active);
        border-left-color: var(--sidebar-item-active-border);
        font-weight: 600;
      }
    }

    .nav-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      width: 20px;
      height: 20px;

      ::ng-deep svg {
        width: 18px;
        height: 18px;
        stroke: currentColor;
        fill: none;
        stroke-width: 1.75;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
    }

    .nav-label {
      overflow: hidden;
      text-overflow: ellipsis;
      transition: opacity 0.2s;
    }

    /* ── Initial letter thumbnail shown when collapsed ── */
    .nav-initial {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      width: 28px;
      height: 28px;
      border-radius: 7px;
      background: var(--sidebar-item-active-bg);
      border: 1px solid var(--sidebar-item-active-border);
      color: var(--sidebar-text-active);
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      transition: background 0.18s, transform 0.18s;
    }

    .nav-item:hover .nav-initial {
      background: var(--sidebar-item-hover-bg);
      transform: scale(1.08);
    }

    .nav-item.active .nav-initial {
      background: var(--sidebar-item-active-bg);
      box-shadow: 0 0 0 2px var(--sidebar-item-active-border);
    }

    /* Center the initial when collapsed */
    .sidenav.collapsed .nav-item {
      justify-content: center;
      padding: 9px 0;
      margin: 0 8px;
    }
  `]
})
export class SidenavComponent {
  private readonly auth = inject(AuthService);
  collapsed = signal(false);

  toggle() {
    this.collapsed.update(v => !v);
  }

  navItems = computed(() =>
    ALL_NAV_ITEMS.filter(item => !item.adminOnly || this.auth.isAdmin)
  );
}
