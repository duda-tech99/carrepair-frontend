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
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { VeiculoService } from '../../../core/services/veiculo.service';
import { Veiculo } from '../../../core/models/veiculo.model';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-veiculo-list',
  standalone: true,
  imports: [
    CommonModule, RouterLink, FormsModule,
    MatTableModule, MatPaginatorModule, MatButtonModule,
    MatIconModule, MatFormFieldModule, MatInputModule,
    MatSnackBarModule, MatDialogModule, MatProgressSpinnerModule
  ],
  template: `
    <div class="page-header">
      <h1 class="page-title">Veí<span>culos</span></h1>
      <a mat-flat-button color="primary" routerLink="/veiculos/novo">
        <mat-icon>add</mat-icon> Novo Veículo
      </a>
    </div>

    <div class="search-bar card" style="padding:16px; margin-bottom:16px;">
      <mat-form-field appearance="outline" style="width:100%" subscriptSizing="dynamic">
        <mat-label>Buscar por marca, modelo ou placa...</mat-label>
        <mat-icon matPrefix>search</mat-icon>
        <input matInput [(ngModel)]="searchTerm" (ngModelChange)="onSearch($event)">
        @if (searchTerm) {
          <button matSuffix mat-icon-button (click)="searchTerm=''; loadData()">
            <mat-icon>close</mat-icon>
          </button>
        }
      </mat-form-field>
    </div>

    <div class="card" style="padding:0; overflow:hidden;">
      @if (loading()) {
        <div class="empty-state"><mat-spinner diameter="40"></mat-spinner></div>
      } @else if (dataSource.data.length === 0) {
        <div class="empty-state">
          <mat-icon>directions_car</mat-icon>
          <p>Nenhum veículo cadastrado</p>
        </div>
      } @else {
        <div style="overflow-x:auto">
          <table mat-table [dataSource]="dataSource" style="width:100%">

            <ng-container matColumnDef="placa">
              <th mat-header-cell *matHeaderCellDef>Placa</th>
              <td mat-cell *matCellDef="let v">
                <span class="placa-tag">{{ v.placa }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="descricao">
              <th mat-header-cell *matHeaderCellDef>Veículo</th>
              <td mat-cell *matCellDef="let v">
                <div style="font-weight:500; color:var(--text-1)">{{ v.marca }} {{ v.modelo }}</div>
                <div style="font-size:.8rem; color:var(--text-3)">{{ v.anoFabric }}/{{ v.anoModelo }}</div>
              </td>
            </ng-container>

            <ng-container matColumnDef="cor">
              <th mat-header-cell *matHeaderCellDef>Cor</th>
              <td mat-cell *matCellDef="let v">{{ v.cor }}</td>
            </ng-container>

            <ng-container matColumnDef="acoes">
              <th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let v">
                <div class="actions-col">
                  <button mat-icon-button [routerLink]="['/veiculos', v.id, 'editar']" matTooltip="Editar">
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button mat-icon-button (click)="confirmDelete(v)" matTooltip="Excluir"
                    style="color:var(--error)">
                    <mat-icon>delete_outline</mat-icon>
                  </button>
                </div>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"
              (click)="router.navigate(['/veiculos', row.id, 'editar'])"></tr>
          </table>
        </div>

        <mat-paginator
          [length]="totalElements()"
          [pageSize]="pageSize"
          [pageSizeOptions]="[10,20,50]"
          (page)="onPageChange($event)" showFirstLastButtons>
        </mat-paginator>
      }
    </div>
  `,
  styles: [`
    .placa-tag {
      font-family: var(--font-display);
      font-size: 1.1rem;
      font-weight: 700;
      letter-spacing: .08em;
      color: var(--primary);
      background: var(--primary-glow);
      padding: 3px 10px;
      border-radius: 6px;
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
export class VeiculoListComponent implements OnInit {
  displayedColumns = ['placa', 'descricao', 'cor', 'acoes'];
  dataSource = new MatTableDataSource<Veiculo>([]);
  loading = signal(true);
  totalElements = signal(0);
  pageSize = 20;
  currentPage = 0;
  searchTerm = '';
  private searchTimeout: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private service: VeiculoService,
    public router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void { this.loadData(); }

  loadData(): void {
    this.loading.set(true);
    this.service.findAll(this.currentPage, this.pageSize).subscribe({
      next: (res) => {
        let data = res.content;
        if (this.searchTerm) {
          const s = this.searchTerm.toLowerCase();
          data = data.filter(v =>
            v.marca.toLowerCase().includes(s) ||
            v.modelo.toLowerCase().includes(s) ||
            v.placa.toLowerCase().includes(s)
          );
        }
        this.dataSource.data = data;
        this.totalElements.set(res.totalElements);
        this.loading.set(false);
      },
      error: () => { this.snackBar.open('Erro ao carregar veículos', 'Fechar', { duration: 3000 }); this.loading.set(false); }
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

  confirmDelete(v: Veiculo): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Excluir Veículo', message: `Excluir ${v.marca} ${v.modelo} (${v.placa})?`,
              confirmLabel: 'Excluir', danger: true }
    });
    ref.afterClosed().subscribe(ok => {
      if (ok) this.service.delete(v.id).subscribe({
        next: () => { this.snackBar.open('Veículo excluído!', 'OK', { duration: 3000 }); this.loadData(); },
        error: () => this.snackBar.open('Erro ao excluir', 'Fechar', { duration: 3000 })
      });
    });
  }
}
