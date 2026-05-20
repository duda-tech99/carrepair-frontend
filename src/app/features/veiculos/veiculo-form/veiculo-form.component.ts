import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { VeiculoService } from '../../../core/services/veiculo.service';
import { ClienteService } from '../../../core/services/cliente.service';
import { Cliente } from '../../../core/models/cliente.model';

@Component({
  selector: 'app-veiculo-form',
  standalone: true,
  imports: [
    CommonModule, RouterLink, ReactiveFormsModule,
    MatButtonModule, MatIconModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatSnackBarModule, MatProgressSpinnerModule
  ],
  template: `
    <div class="page-header">
      <div style="display:flex; align-items:center; gap:12px;">
        <a mat-icon-button routerLink="/veiculos"><mat-icon>arrow_back</mat-icon></a>
        <h1 class="page-title">{{ isEditing() ? 'Editar' : 'Novo' }} <span>Veículo</span></h1>
      </div>
    </div>

    @if (loadingData()) {
      <div class="empty-state"><mat-spinner diameter="40"></mat-spinner></div>
    } @else {
      <div class="card" style="max-width:720px;">
        <form [formGroup]="form" (ngSubmit)="onSubmit()">

          <!-- Placa em destaque -->
          <div class="placa-section">
            <mat-form-field appearance="outline" style="width:200px;">
              <mat-label>Placa</mat-label>
              <input matInput formControlName="placa" maxlength="7"
                placeholder="ABC1234" style="text-transform:uppercase; font-size:1.2rem; letter-spacing:.1em; font-weight:700;">
              @if (form.get('placa')?.hasError('pattern') && form.get('placa')?.touched) {
                <mat-error>Formato: ABC1234 ou ABC1D23</mat-error>
              }
            </mat-form-field>
          </div>

          <div class="form-section">
            <h3 class="form-section-title">Dados do Veículo</h3>
            <div class="form-row">
              <mat-form-field appearance="outline">
                <mat-label>Marca</mat-label>
                <input matInput formControlName="marca" maxlength="20">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Modelo</mat-label>
                <input matInput formControlName="modelo" maxlength="20">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Ano de Fabricação</mat-label>
                <input matInput type="number" formControlName="anoFabric" min="1900" max="2100">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Ano do Modelo</mat-label>
                <input matInput type="number" formControlName="anoModelo" min="1900" max="2100">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Cor</mat-label>
                <input matInput formControlName="cor" maxlength="20">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Cliente proprietário</mat-label>
                <mat-select formControlName="clienteId">
                  <mat-option [value]="null">— Nenhum —</mat-option>
                  @for (c of clientes; track c.id) {
                    <mat-option [value]="c.id">{{ c.nome }} ({{ formatCpf(c.cpf) }})</mat-option>
                  }
                </mat-select>
              </mat-form-field>
            </div>
          </div>

          <div class="form-actions">
            <a mat-stroked-button routerLink="/veiculos">Cancelar</a>
            <button mat-flat-button color="primary" type="submit"
              [disabled]="form.invalid || saving()">
              @if (saving()) { <mat-spinner diameter="18" style="margin-right:8px"></mat-spinner> }
              <mat-icon>{{ isEditing() ? 'save' : 'add' }}</mat-icon>
              {{ isEditing() ? 'Salvar' : 'Cadastrar Veículo' }}
            </button>
          </div>
        </form>
      </div>
    }
  `,
  styles: [`
    .placa-section {
      display: flex;
      justify-content: center;
      padding: 16px 0 24px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 24px;
    }
    .form-section { margin-bottom: 24px; }
    .form-section-title {
      font-family: var(--font-display);
      font-size: 1rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: .06em;
      color: var(--text-3);
      margin: 0 0 16px;
      padding-bottom: 8px;
      border-bottom: 1px solid var(--border);
    }
    .form-actions {
      display: flex; gap: 12px; justify-content: flex-end;
      padding-top: 16px; border-top: 1px solid var(--border);
      button, a { display: flex; align-items: center; gap: 6px; }
    }
    mat-form-field { width: 100%; }
  `]
})
export class VeiculoFormComponent implements OnInit {
  form!: FormGroup;
  isEditing = signal(false);
  loadingData = signal(false);
  saving = signal(false);
  clientes: Cliente[] = [];
  private veiculoId?: string;

  constructor(
    private fb: FormBuilder,
    private service: VeiculoService,
    private clienteService: ClienteService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.buildForm();
    this.clienteService.findAll(0, 100).subscribe({ next: r => this.clientes = r.content });
    this.veiculoId = this.route.snapshot.params['id'];
    if (this.veiculoId) {
      this.isEditing.set(true);
      this.loadingData.set(true);
      this.service.findById(this.veiculoId).subscribe({
        next: v => { this.form.patchValue(v); this.loadingData.set(false); },
        error: () => { this.snackBar.open('Erro ao carregar veículo', 'Fechar', { duration: 3000 }); this.router.navigate(['/veiculos']); }
      });
    }
  }

  buildForm(): void {
    this.form = this.fb.group({
      marca:      ['', [Validators.required, Validators.maxLength(20)]],
      modelo:     ['', [Validators.required, Validators.maxLength(20)]],
      anoFabric:  [new Date().getFullYear(), [Validators.required, Validators.min(1900), Validators.max(2100)]],
      anoModelo:  [new Date().getFullYear(), [Validators.required, Validators.min(1900), Validators.max(2100)]],
      placa:      ['', [Validators.required, Validators.pattern(/^[A-Z]{3}\d([A-Z]\d{2}|\d{3})$/)]],
      cor:        ['', [Validators.required, Validators.maxLength(20)]],
      clienteId:  [null],
    });
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    const dto = this.form.value;
    const op = this.isEditing() ? this.service.update(this.veiculoId!, dto) : this.service.insert(dto);
    op.subscribe({
      next: () => {
        this.snackBar.open(this.isEditing() ? 'Veículo atualizado!' : 'Veículo cadastrado!', 'OK', { duration: 3000 });
        this.router.navigate(['/veiculos']);
      },
      error: err => {
        this.snackBar.open(err?.error?.message ?? 'Erro ao salvar', 'Fechar', { duration: 4000 });
        this.saving.set(false);
      }
    });
  }

  formatCpf(cpf: string): string {
    if (!cpf || cpf.length !== 11) return cpf;
    return `${cpf.slice(0,3)}.${cpf.slice(3,6)}.${cpf.slice(6,9)}-${cpf.slice(9)}`;
  }
}
