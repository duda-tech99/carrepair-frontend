import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ServicoService } from '../../../core/services/servico.service';
import { Servico } from '../../../core/models/servico.model';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-servico-list',
  standalone: true,
  imports: [
    CommonModule, RouterLink,
    MatTableModule, MatPaginatorModule, MatButtonModule,
    MatIconModule, MatSnackBarModule, MatDialogModule, MatProgressSpinnerModule
  ],
  template: `
    <div class="page-header">
      <h1 class="page-title">Ser<span>viços</span></h1>
      <a mat-flat-button color="primary" routerLink="/servicos/novo">
        <mat-icon>add</mat-icon> Novo Serviço
      </a>
    </div>

    <div class="card" style="padding:0; overflow:hidden;">
      @if (loading()) {
        <div class="empty-state"><mat-spinner diameter="40"></mat-spinner></div>
      } @else if (dataSource.data.length === 0) {
        <div class="empty-state">
          <mat-icon>construction</mat-icon>
          <p>Nenhum serviço cadastrado</p>
        </div>
      } @else {
        <div style="overflow-x:auto">
          <table mat-table [dataSource]="dataSource" style="width:100%">

            <ng-container matColumnDef="descricao">
              <th mat-header-cell *matHeaderCellDef>Descrição</th>
              <td mat-cell *matCellDef="let s">
                <div style="font-weight:500; color:var(--text-1)">{{ s.descricao }}</div>
              </td>
            </ng-container>

            <ng-container matColumnDef="mecanico">
              <th mat-header-cell *matHeaderCellDef>Mecânico</th>
              <td mat-cell *matCellDef="let s">{{ s.mecanico }}</td>
            </ng-container>

            <ng-container matColumnDef="inicio">
              <th mat-header-cell *matHeaderCellDef>Início</th>
              <td mat-cell *matCellDef="let s">{{ s.dataHoraInicio | date:'dd/MM/yyyy HH:mm' }}</td>
            </ng-container>

            <ng-container matColumnDef="termino">
              <th mat-header-cell *matHeaderCellDef>Término</th>
              <td mat-cell *matCellDef="let s">
                @if (s.dataHoraTermino) {
                  {{ s.dataHoraTermino | date:'dd/MM/yyyy HH:mm' }}
                } @else {
                  <span class="tag tag-em_andamento">Em andamento</span>
                }
              </td>
            </ng-container>

            <ng-container matColumnDef="valor">
              <th mat-header-cell *matHeaderCellDef>Valor</th>
              <td mat-cell *matCellDef="let s">
                <span class="valor-tag">{{ s.valor | currency:'BRL':'symbol':'1.2-2' }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="acoes">
              <th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let s">
                <div class="actions-col">
                  <button mat-icon-button [routerLink]="['/servicos', s.id, 'editar']" matTooltip="Editar">
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button mat-icon-button (click)="confirmDelete(s)" matTooltip="Excluir"
                    style="color:var(--error)">
                    <mat-icon>delete_outline</mat-icon>
                  </button>
                </div>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"
              (click)="router.navigate(['/servicos', row.id, 'editar'])"></tr>
          </table>
        </div>
        <mat-paginator [length]="totalElements()" [pageSize]="pageSize"
          [pageSizeOptions]="[10,20,50]" (page)="onPageChange($event)" showFirstLastButtons>
        </mat-paginator>
      }
    </div>
  `,
  styles: [`
    .valor-tag { color: var(--success); font-weight: 600; font-family: var(--font-display); font-size: 1rem; }
    th.mat-header-cell {
      color: var(--text-3) !important;
      font-size: .75rem; text-transform: uppercase;
      letter-spacing: .06em; font-weight: 600;
      border-bottom-color: var(--border) !important;
    }
    td.mat-cell { color: var(--text-2); font-size:.875rem;
                  border-bottom-color: var(--border) !important; }
    mat-paginator { background: transparent; border-top: 1px solid var(--border); }
  `]
})
export class ServicoListComponent implements OnInit {
  displayedColumns = ['descricao', 'mecanico', 'inicio', 'termino', 'valor', 'acoes'];
  dataSource = new MatTableDataSource<Servico>([]);
  loading = signal(true);
  totalElements = signal(0);
  pageSize = 20;
  currentPage = 0;

  constructor(
    private service: ServicoService,
    public router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void { this.loadData(); }

  loadData(): void {
    this.loading.set(true);
    this.service.findAll(this.currentPage, this.pageSize).subscribe({
      next: res => { this.dataSource.data = res.content; this.totalElements.set(res.totalElements); this.loading.set(false); },
      error: () => { this.snackBar.open('Erro ao carregar serviços', 'Fechar', { duration: 3000 }); this.loading.set(false); }
    });
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex; this.pageSize = event.pageSize; this.loadData();
  }

  confirmDelete(s: Servico): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Excluir Serviço', message: `Excluir "${s.descricao}"?`, confirmLabel: 'Excluir', danger: true }
    });
    ref.afterClosed().subscribe(ok => {
      if (ok) this.service.delete(s.id).subscribe({
        next: () => { this.snackBar.open('Serviço excluído!', 'OK', { duration: 3000 }); this.loadData(); },
        error: () => this.snackBar.open('Erro ao excluir', 'Fechar', { duration: 3000 })
      });
    });
  }
}
