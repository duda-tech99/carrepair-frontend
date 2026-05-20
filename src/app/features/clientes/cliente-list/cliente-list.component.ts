import { Component, OnInit, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ClienteService } from '../../../core/services/cliente.service';
import { Cliente } from '../../../core/models/cliente.model';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-cliente-list',
  standalone: true,
  imports: [
    CommonModule, RouterLink, FormsModule,
    MatTableModule, MatPaginatorModule, MatSortModule,
    MatButtonModule, MatIconModule, MatFormFieldModule,
    MatInputModule, MatMenuModule, MatSnackBarModule,
    MatDialogModule, MatProgressSpinnerModule
  ],
  template: `
    <div class="page-header">
      <h1 class="page-title">Cli<span>entes</span></h1>
      <a mat-flat-button color="primary" routerLink="/clientes/novo">
        <mat-icon>add</mat-icon> Novo Cliente
      </a>
    </div>

    <!-- Search bar -->
    <div class="search-bar card" style="padding:16px; margin-bottom:16px;">
      <mat-form-field appearance="outline" class="search-field" subscriptSizing="dynamic">
        <mat-label>Buscar por nome, CPF ou cidade...</mat-label>
        <mat-icon matPrefix>search</mat-icon>
        <input matInput [(ngModel)]="searchTerm" (ngModelChange)="onSearch($event)">
        @if (searchTerm) {
          <button matSuffix mat-icon-button (click)="searchTerm=''; loadData()">
            <mat-icon>close</mat-icon>
          </button>
        }
      </mat-form-field>
    </div>

    <!-- Table -->
    <div class="card table-card">
      @if (loading()) {
        <div class="empty-state"><mat-spinner diameter="40"></mat-spinner></div>
      } @else if (dataSource.data.length === 0) {
        <div class="empty-state">
          <mat-icon>people_outline</mat-icon>
          <p>Nenhum cliente cadastrado</p>
        </div>
      } @else {
        <div class="table-wrap">
          <table mat-table [dataSource]="dataSource" class="w-full">

            <ng-container matColumnDef="nome">
              <th mat-header-cell *matHeaderCellDef>Nome</th>
              <td mat-cell *matCellDef="let c">
                <div class="cell-primary">{{ c.nome }}</div>
              </td>
            </ng-container>

            <ng-container matColumnDef="cpf">
              <th mat-header-cell *matHeaderCellDef>CPF</th>
              <td mat-cell *matCellDef="let c">{{ formatCpf(c.cpf) }}</td>
            </ng-container>

            <ng-container matColumnDef="telefone">
              <th mat-header-cell *matHeaderCellDef>Telefone</th>
              <td mat-cell *matCellDef="let c">{{ formatTelefone(c.telefone) }}</td>
            </ng-container>

            <ng-container matColumnDef="cidade">
              <th mat-header-cell *matHeaderCellDef>Cidade / Estado</th>
              <td mat-cell *matCellDef="let c">{{ c.cidade }} — {{ c.estado }}</td>
            </ng-container>

            <ng-container matColumnDef="acoes">
              <th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let c">
                <div class="actions-col">
                  <button mat-icon-button [routerLink]="['/clientes', c.id, 'editar']"
                    matTooltip="Editar">
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button mat-icon-button (click)="confirmDelete(c)" matTooltip="Excluir"
                    style="color: var(--error)">
                    <mat-icon>delete_outline</mat-icon>
                  </button>
                </div>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"
              (click)="router.navigate(['/clientes', row.id, 'editar'])"></tr>
          </table>
        </div>

        <mat-paginator
          [length]="totalElements()"
          [pageSize]="pageSize"
          [pageSizeOptions]="[10, 20, 50]"
          (page)="onPageChange($event)"
          showFirstLastButtons>
        </mat-paginator>
      }
    </div>
  `,
  styles: [`
    .search-field { width: 100%; }
    .table-wrap { overflow-x: auto; }
    .table-card { padding: 0; overflow: hidden; }
    .w-full { width: 100%; }
    .cell-primary { font-weight: 500; color: var(--text-1); }
    th.mat-header-cell {
      color: var(--text-3) !important;
      font-size: .75rem;
      text-transform: uppercase;
      letter-spacing: .06em;
      font-weight: 600;
      border-bottom-color: var(--border) !important;
    }
    td.mat-cell {
      color: var(--text-2);
      font-size: .875rem;
      border-bottom-color: var(--border) !important;
    }
    mat-paginator { background: transparent; border-top: 1px solid var(--border); }
  `]
})
export class ClienteListComponent implements OnInit {
  displayedColumns = ['nome', 'cpf', 'telefone', 'cidade', 'acoes'];
  dataSource = new MatTableDataSource<Cliente>([]);
  loading = signal(true);
  totalElements = signal(0);
  pageSize = 20;
  currentPage = 0;
  searchTerm = '';
  searchTimeout: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private service: ClienteService,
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
          data = data.filter(c =>
            c.nome.toLowerCase().includes(s) ||
            c.cpf.includes(s) ||
            c.cidade.toLowerCase().includes(s)
          );
        }
        this.dataSource.data = data;
        this.totalElements.set(res.totalElements);
        this.loading.set(false);
      },
      error: () => {
        this.snackBar.open('Erro ao carregar clientes', 'Fechar', { duration: 3000 });
        this.loading.set(false);
      }
    });
  }

  onSearch(value: string): void {
    if (this.searchTimeout) clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => this.loadData(), 300);
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadData();
  }

  confirmDelete(cliente: Cliente): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Excluir Cliente',
        message: `Tem certeza que deseja excluir "${cliente.nome}"?`,
        confirmLabel: 'Excluir',
        danger: true
      }
    });
    ref.afterClosed().subscribe(ok => {
      if (ok) {
        this.service.delete(cliente.id).subscribe({
          next: () => {
            this.snackBar.open('Cliente excluído com sucesso!', 'OK', { duration: 3000 });
            this.loadData();
          },
          error: () => this.snackBar.open('Erro ao excluir cliente', 'Fechar', { duration: 3000 })
        });
      }
    });
  }

  formatCpf(cpf: string): string {
    if (!cpf || cpf.length !== 11) return cpf;
    return `${cpf.slice(0,3)}.${cpf.slice(3,6)}.${cpf.slice(6,9)}-${cpf.slice(9)}`;
  }

  formatTelefone(t: string): string {
    if (!t) return '';
    if (t.length === 11) return `(${t.slice(0,2)}) ${t.slice(2,7)}-${t.slice(7)}`;
    if (t.length === 10) return `(${t.slice(0,2)}) ${t.slice(2,6)}-${t.slice(6)}`;
    return t;
  }
}
