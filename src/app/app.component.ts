import { Component, signal } from '@angular/core';
import { RouterModule, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBarModule } from '@angular/material/snack-bar';

interface NavItem {
  icon: string;
  label: string;
  route: string;
  badge?: number;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule, RouterModule, RouterLink, RouterLinkActive,
    MatIconModule, MatButtonModule, MatTooltipModule, MatSnackBarModule
  ],
  template: `
    <div class="layout" [class.collapsed]="sidebarCollapsed()">

      <!-- ── Sidebar ──────────────────────────────────── -->
      <aside class="sidebar">
        <div class="sidebar-header">
          <div class="logo">
            <span class="logo-icon"><mat-icon>build_circle</mat-icon></span>
            <span class="logo-text">Car<strong>Repair</strong></span>
          </div>
          <button mat-icon-button class="collapse-btn"
            (click)="sidebarCollapsed.set(!sidebarCollapsed())"
            [matTooltip]="sidebarCollapsed() ? 'Expandir' : 'Recolher'">
            <mat-icon>{{ sidebarCollapsed() ? 'menu_open' : 'menu' }}</mat-icon>
          </button>
        </div>

        <nav class="sidebar-nav">
          @for (item of navItems; track item.route) {
            <a class="nav-item"
               [routerLink]="item.route"
               routerLinkActive="active"
               [matTooltip]="sidebarCollapsed() ? item.label : ''"
               matTooltipPosition="right">
              <mat-icon>{{ item.icon }}</mat-icon>
              <span class="nav-label">{{ item.label }}</span>
              @if (item.badge) {
                <span class="nav-badge">{{ item.badge }}</span>
              }
            </a>
          }
        </nav>

        <div class="sidebar-footer">
          <div class="version">v1.0.0</div>
        </div>
      </aside>

      <!-- ── Main area ────────────────────────────────── -->
      <div class="main-wrap">
        <header class="topbar">
          <div class="topbar-left">
            <button mat-icon-button (click)="sidebarCollapsed.set(!sidebarCollapsed())">
              <mat-icon>menu</mat-icon>
            </button>
          </div>
          <div class="topbar-right">
            <div class="user-chip">
              <mat-icon>account_circle</mat-icon>
              <span>Oficina</span>
            </div>
          </div>
        </header>

        <main class="page-content">
          <router-outlet />
        </main>
      </div>

    </div>
  `,
  styles: [`
    /* ── Layout shell ───────────────────────────────── */
    .layout {
      display: flex;
      height: 100vh;
      overflow: hidden;
    }

    /* ── Sidebar ────────────────────────────────────── */
    .sidebar {
      width: 240px;
      min-width: 240px;
      background: var(--bg-0);
      border-right: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      transition: width .25s ease, min-width .25s ease;
      overflow: hidden;
    }

    .layout.collapsed .sidebar {
      width: 64px;
      min-width: 64px;
    }

    .sidebar-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 20px 16px 16px;
      border-bottom: 1px solid var(--border);
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 10px;
      white-space: nowrap;
      overflow: hidden;
    }

    .logo-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px; height: 32px;
      background: var(--primary);
      border-radius: 8px;
      flex-shrink: 0;
      mat-icon { color: #000; font-size: 20px; width: 20px; height: 20px; }
    }

    .logo-text {
      font-family: var(--font-display);
      font-size: 1.2rem;
      letter-spacing: .04em;
      text-transform: uppercase;
      color: var(--text-1);
      strong { color: var(--primary); }
    }

    .collapse-btn { color: var(--text-3) !important; }

    .layout.collapsed .logo-text,
    .layout.collapsed .nav-label,
    .layout.collapsed .nav-badge,
    .layout.collapsed .version { display: none; }

    .layout.collapsed .sidebar-header { justify-content: center; }
    .layout.collapsed .collapse-btn { display: none; }

    /* ── Nav ────────────────────────────────────────── */
    .sidebar-nav {
      flex: 1;
      padding: 12px 8px;
      display: flex;
      flex-direction: column;
      gap: 2px;
      overflow-y: auto;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      border-radius: 8px;
      color: var(--text-2);
      text-decoration: none;
      font-size: .9rem;
      font-weight: 500;
      white-space: nowrap;
      transition: background .15s, color .15s;

      mat-icon { font-size: 20px; width: 20px; height: 20px; flex-shrink: 0; }

      &:hover {
        background: rgba(255,255,255,.05);
        color: var(--text-1);
      }

      &.active {
        background: var(--primary-glow);
        color: var(--primary);
        mat-icon { color: var(--primary); }
      }
    }

    .nav-badge {
      margin-left: auto;
      background: var(--primary);
      color: #000;
      font-size: .65rem;
      font-weight: 700;
      padding: 2px 6px;
      border-radius: 10px;
    }

    .layout.collapsed .nav-item {
      padding: 10px;
      justify-content: center;
    }

    .sidebar-footer {
      padding: 12px 16px;
      border-top: 1px solid var(--border);
    }

    .version { font-size: .7rem; color: var(--text-3); }

    /* ── Main / Topbar ──────────────────────────────── */
    .main-wrap {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      background: var(--bg-1);
    }

    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 56px;
      padding: 0 24px;
      border-bottom: 1px solid var(--border);
      background: var(--bg-0);
      flex-shrink: 0;
    }

    .topbar-left button { color: var(--text-2) !important; }

    .user-chip {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 14px;
      border-radius: 20px;
      background: var(--bg-2);
      border: 1px solid var(--border);
      font-size: .85rem;
      color: var(--text-2);
      mat-icon { font-size: 18px; width: 18px; height: 18px; color: var(--primary); }
    }

    .page-content {
      flex: 1;
      overflow-y: auto;
      padding: 32px;
    }

    @media (max-width: 768px) {
      .page-content { padding: 20px 16px; }
    }
  `]
})
export class AppComponent {
  sidebarCollapsed = signal(false);

  navItems: NavItem[] = [
    { icon: 'dashboard',       label: 'Dashboard',         route: '/dashboard' },
    { icon: 'receipt_long',    label: 'Ordens de Serviço', route: '/ordens-servico' },
    { icon: 'people',          label: 'Clientes',          route: '/clientes' },
    { icon: 'directions_car',  label: 'Veículos',          route: '/veiculos' },
    { icon: 'construction',    label: 'Serviços',          route: '/servicos' },
  ];
}
