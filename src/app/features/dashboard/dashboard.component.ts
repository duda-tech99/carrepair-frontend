import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { forkJoin } from 'rxjs';
import { ClienteService } from '../../core/services/cliente.service';
import { VeiculoService } from '../../core/services/veiculo.service';
import { OrdemServicoService } from '../../core/services/ordem-servico.service';
import { ServicoService } from '../../core/services/servico.service';
import { OrdemServico, STATUS_OS_LABELS } from '../../core/models/ordem-servico.model';

interface StatCard {
  label: string;
  value: number | string;
  icon: string;
  color: string;
  route: string;
  loading: boolean;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, MatButtonModule],
  template: `
    <div class="dashboard">
      <div class="page-header">
        <h1 class="page-title">Dash<span>board</span></h1>
        <span class="subtitle">Visão geral do sistema</span>
      </div>

      <!-- Stats grid -->
      <div class="stats-grid">
        @for (card of statCards; track card.label) {
          <a class="stat-card" [routerLink]="card.route">
            <div class="stat-icon" [style.background]="card.color + '1a'"
                 [style.color]="card.color">
              <mat-icon>{{ card.icon }}</mat-icon>
            </div>
            <div class="stat-body">
              <div class="stat-value" [class.loading]="card.loading">
                {{ card.loading ? '...' : card.value }}
              </div>
              <div class="stat-label">{{ card.label }}</div>
            </div>
            <mat-icon class="stat-arrow">chevron_right</mat-icon>
          </a>
        }
      </div>

      <!-- Recent OS -->
      <div class="card mt-32">
        <div class="section-header">
          <h2 class="section-title">Ordens de Serviço Recentes</h2>
          <a mat-stroked-button routerLink="/ordens-servico">Ver todas</a>
        </div>

        @if (loadingOS()) {
          <div class="empty-state"><p>Carregando...</p></div>
        } @else if (recentOS().length === 0) {
          <div class="empty-state">
            <mat-icon>receipt_long</mat-icon>
            <p>Nenhuma ordem de serviço encontrada</p>
          </div>
        } @else {
          <div class="os-list">
            @for (os of recentOS(); track os.id) {
              <div class="os-item">
                <div class="os-id">OS #{{ os.id.slice(-6).toUpperCase() }}</div>
                <div class="os-problem">{{ os.problema }}</div>
                <div class="os-date">{{ os.dataEntrada | date:'dd/MM/yyyy' }}</div>
                <div [class]="'tag tag-' + os.status.toLowerCase()">
                  {{ statusLabel(os.status) }}
                </div>
              </div>
            }
          </div>
        }
      </div>

      <!-- Quick actions -->
      <div class="card mt-24">
        <h2 class="section-title" style="margin-bottom:16px">Ações Rápidas</h2>
        <div class="quick-actions">
          <a mat-flat-button color="primary" routerLink="/ordens-servico/nova">
            <mat-icon>add</mat-icon> Nova OS
          </a>
          <a mat-stroked-button routerLink="/clientes/novo">
            <mat-icon>person_add</mat-icon> Novo Cliente
          </a>
          <a mat-stroked-button routerLink="/veiculos/novo">
            <mat-icon>add_circle</mat-icon> Novo Veículo
          </a>
          <a mat-stroked-button routerLink="/servicos/novo">
            <mat-icon>build</mat-icon> Novo Serviço
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { max-width: 960px; }

    .subtitle {
      color: var(--text-3);
      font-size: .9rem;
      align-self: flex-end;
    }

    /* Stats */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 16px;
      margin-bottom: 0;
    }

    .stat-card {
      display: flex;
      align-items: center;
      gap: 16px;
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 20px;
      text-decoration: none;
      color: var(--text-1);
      transition: border-color .2s, transform .2s;

      &:hover {
        border-color: var(--border-hover);
        transform: translateY(-2px);
      }
    }

    .stat-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 48px; height: 48px;
      border-radius: 12px;
      flex-shrink: 0;
      mat-icon { font-size: 24px; width: 24px; height: 24px; }
    }

    .stat-body { flex: 1; }
    .stat-value { font-family: var(--font-display); font-size: 2rem;
                  font-weight: 800; line-height: 1; }
    .stat-value.loading { color: var(--text-3); font-size: 1rem; }
    .stat-label { font-size: .8rem; color: var(--text-3); margin-top: 4px;
                  text-transform: uppercase; letter-spacing: .04em; }
    .stat-arrow { color: var(--text-3); }

    /* OS list */
    .mt-32 { margin-top: 32px; }
    .mt-24 { margin-top: 24px; }

    .section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
    }

    .section-title {
      font-family: var(--font-display);
      font-size: 1.2rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: .04em;
      margin: 0;
    }

    .os-list { display: flex; flex-direction: column; gap: 0; }

    .os-item {
      display: grid;
      grid-template-columns: 120px 1fr 110px 160px;
      align-items: center;
      gap: 16px;
      padding: 12px 0;
      border-bottom: 1px solid var(--border);
      font-size: .875rem;

      &:last-child { border-bottom: none; }

      @media (max-width: 600px) {
        grid-template-columns: 1fr 1fr;
        grid-template-rows: auto auto;
      }
    }

    .os-id { font-family: var(--font-display); font-weight: 700;
             color: var(--primary); font-size: 1rem; }
    .os-problem { color: var(--text-2); white-space: nowrap;
                  overflow: hidden; text-overflow: ellipsis; }
    .os-date { color: var(--text-3); }

    /* Quick actions */
    .quick-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      a { display: flex; align-items: center; gap: 8px; }
    }
  `]
})
export class DashboardComponent implements OnInit {
  statCards: StatCard[] = [
    { label: 'Clientes', value: 0, icon: 'people', color: '#f97316', route: '/clientes', loading: true },
    { label: 'Veículos', value: 0, icon: 'directions_car', color: '#38bdf8', route: '/veiculos', loading: true },
    { label: 'Ordens de Serviço', value: 0, icon: 'receipt_long', color: '#22c55e', route: '/ordens-servico', loading: true },
    { label: 'Serviços', value: 0, icon: 'construction', color: '#a78bfa', route: '/servicos', loading: true },
  ];

  recentOS = signal<OrdemServico[]>([]);
  loadingOS = signal(true);

  constructor(
    private clienteService: ClienteService,
    private veiculoService: VeiculoService,
    private osService: OrdemServicoService,
    private servicoService: ServicoService,
  ) {}

  ngOnInit(): void {
    forkJoin({
      clientes: this.clienteService.findAll(0, 1),
      veiculos: this.veiculoService.findAll(0, 1),
      os: this.osService.findAll(0, 1),
      servicos: this.servicoService.findAll(0, 1),
    }).subscribe({
      next: (res) => {
        this.statCards[0].value = res.clientes.totalElements;
        this.statCards[1].value = res.veiculos.totalElements;
        this.statCards[2].value = res.os.totalElements;
        this.statCards[3].value = res.servicos.totalElements;
        this.statCards.forEach(c => c.loading = false);
      },
      error: () => this.statCards.forEach(c => { c.value = '—'; c.loading = false; })
    });

    this.osService.findAll(0, 5).subscribe({
      next: (res) => { this.recentOS.set(res.content); this.loadingOS.set(false); },
      error: () => this.loadingOS.set(false)
    });
  }

  statusLabel(status: string): string {
    return STATUS_OS_LABELS[status as keyof typeof STATUS_OS_LABELS] ?? status;
  }
}
