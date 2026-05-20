import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { OrdemServicoService } from '../../../core/services/ordem-servico.service';
import { OrdemServico, STATUS_OS_LABELS, StatusOS } from '../../../core/models/ordem-servico.model';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-os-list',
  standalone: true,
  imports: [
    CommonModule, RouterLink, FormsModule,
    MatTableModule, MatPaginatorModule, MatButtonModule,
    MatIconModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatSnackBarModule, MatDialogModule,
    MatProgressSpinnerModule, MatChipsModule
  ],
  template: `
    <div class="page-header">
      <h1 class="page-title">Ordens de <span>Serviço</span></h1>
      <a mat-flat-button color="primary" routerLink="/ordens-servico/nova">
        <mat-icon>add</mat-icon> Nova OS
      </a>
    </div>

    <!-- Filters -->
    <div class="card filters-bar">
      <mat-form-field appearance="outline" style="width:100%; max-width:340px" subscriptSizing="dynamic">
        <mat-label>Buscar problema...</mat-label>
        <mat-icon matPrefix>search</mat-icon>
        <input matInput [(ngModel)]="searchTerm" (ngModelChange)="onSearch($event)">
      </mat-form-field>

      <mat-form-field appearance="outline" style="width:200px" subscriptSizing="dynamic">
        <mat-label>Status</mat-label>
        <mat-select [(ngModel)]="filterStatus" (ngModelChange)="loadData()">
          <mat-option value="">Todos</mat-option>
          @for (s of statusList; track s.value) {
            <mat-option [value]="s.value">{{ s.label }}</mat-option>
          }
        </mat-select>
      </mat-form-field>
    </div>

    <div class="card" style="padding:0; overflow:hidden; margin-top:16px">
      @if (loading()) {
        <div class="empty-state"><mat-spinner diameter="40"></mat-spinner></div>
      } @else if (dataSource.data.length === 0) {
        <div class="empty-state">
          <mat-icon>receipt_long</mat-icon>
          <p>Nenhuma ordem de serviço encontrada</p>
        </div>
      } @else {
        <div style="overflow-x:auto">
          <table mat-table [dataSource]="dataSource" style="width:100%">

            <ng-container matColumnDef="numero">
              <th mat-header-cell *matHeaderCellDef>#</th>
              <td mat-cell *matCellDef="let os">
                <span class="os-num">{{ os.id.slice(-6).toUpperCase() }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="problema">
              <th mat-header-cell *matHeaderCellDef>Problema</th>
              <td mat-cell *matCellDef="let os">
                <div style="font-weight:500;color:var(--text-1);max-width:280px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
                  {{ os.problema }}
                </div>
                @if (os.observacao) {
                  <div style="font-size:.8rem;color:var(--text-3)">{{ os.observacao }}</div>
                }
              </td>
            </ng-container>

            <ng-container matColumnDef="dataEntrada">
              <th mat-header-cell *matHeaderCellDef>Entrada</th>
              <td mat-cell *matCellDef="let os">{{ os.dataEntrada | date:'dd/MM/yyyy' }}</td>
            </ng-container>

            <ng-container matColumnDef="dataSaida">
              <th mat-header-cell *matHeaderCellDef>Saída</th>
              <td mat-cell *matCellDef="let os">
                {{ os.dataSaida ? (os.dataSaida | date:'dd/MM/yyyy') : '—' }}
              </td>
            </ng-container>

            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Status</th>
              <td mat-cell *matCellDef="let os">
                <span [class]="'tag tag-' + os.status.toLowerCase()">
                  {{ statusLabel(os.status) }}
                </span>
              </td>
            </ng-container>

            <ng-container matColumnDef="acoes">
              <th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let os">
                <div class="actions-col">
                  <button mat-icon-button [routerLink]="['/ordens-servico', os.id, 'editar']" matTooltip="Editar">
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button mat-icon-button (click)="confirmDelete(os)" matTooltip="Excluir"
                    style="color:var(--error)">
                    <mat-icon>delete_outline</mat-icon>
                  </button>
                </div>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"
              (click)="router.navigate(['/ordens-servico', row.id, 'editar'])"></tr>
          </table>
        </div>
        <mat-paginator [length]="totalElements()" [pageSize]="pageSize"
          [pageSizeOptions]="[10,20,50]" (page)="onPageChange($event)" showFirstLastButtons>
        </mat-paginator>
      }
    </div>
  `,
  styles: [`
    .filters-bar { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; }
    .os-num {
      font-family: var(--font-display);
      font-weight: 700;
      color: var(--primary);
      font-size: 1rem;
    }
    th.mat-header-cell {
      color: var(--text-3) !important;
      font-size: .75rem;
      text-transform: uppercase;
      letter-spacing: .06em;
      font-weight: 600;
      border-bottom-color: var(--border) !important;
    }
    td.mat-cell { color: var(--text-2); font-size:.875rem;
                  border-bottom-color: var(--border) !important; }
    mat-paginator { background: transparent; border-top: 1px solid var(--border); }
  `]
})
export class OsListComponent implements OnInit {
  displayedColumns = ['numero', 'problema', 'dataEntrada', 'dataSaida', 'status', 'acoes'];
  dataSource = new MatTableDataSource<OrdemServico>([]);
  loading = signal(true);
  totalElements = signal(0);
  pageSize = 20;
  currentPage = 0;
  searchTerm = '';
  filterStatus = '';
  private searchTimeout: ReturnType<typeof setTimeout> | null = null;

  statusList = Object.entries(STATUS_OS_LABELS).map(([value, label]) => ({ value, label }));

  constructor(
    private service: OrdemServicoService,
    public router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void { this.loadData(); }

  loadData(): void {
    this.loading.set(true);
    this.service.findAll(this.currentPage, this.pageSize).subscribe({
      next: res => {
        let data = res.content;
        if (this.searchTerm) {
          const s = this.searchTerm.toLowerCase();
          data = data.filter(o => o.problema.toLowerCase().includes(s));
        }
        if (this.filterStatus) {
          data = data.filter(o => o.status === this.filterStatus);
        }
        this.dataSource.data = data;
        this.totalElements.set(res.totalElements);
        this.loading.set(false);
      },
      error: () => { this.snackBar.open('Erro ao carregar OSs', 'Fechar', { duration: 3000 }); this.loading.set(false); }
    });
  }

  onSearch(v: string): void {
    if (this.searchTimeout) clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => this.loadData(), 300);
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadData();
  }

  statusLabel(s: string): string {
    return STATUS_OS_LABELS[s as StatusOS] ?? s;
  }

  confirmDelete(os: OrdemServico): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Excluir OS', message: `Excluir a OS #${os.id.slice(-6).toUpperCase()}?`,
              confirmLabel: 'Excluir', danger: true }
    });
    ref.afterClosed().subscribe(ok => {
      if (ok) this.service.delete(os.id).subscribe({
        next: () => { this.snackBar.open('OS excluída!', 'OK', { duration: 3000 }); this.loadData(); },
        error: () => this.snackBar.open('Erro ao excluir', 'Fechar', { duration: 3000 })
      });
    });
  }
}
