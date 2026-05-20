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
import { ClienteService } from '../../../core/services/cliente.service';

const ESTADOS_BR = [
  'AC','AL','AP','AM','BA','CE','DF','ES','GO','MA',
  'MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN',
  'RS','RO','RR','SC','SP','SE','TO'
];

@Component({
  selector: 'app-cliente-form',
  standalone: true,
  imports: [
    CommonModule, RouterLink, ReactiveFormsModule,
    MatButtonModule, MatIconModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatSnackBarModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="page-header">
      <div style="display:flex; align-items:center; gap:12px;">
        <a mat-icon-button routerLink="/clientes"><mat-icon>arrow_back</mat-icon></a>
        <h1 class="page-title">
          {{ isEditing() ? 'Editar' : 'Novo' }} <span>Cliente</span>
        </h1>
      </div>
    </div>

    @if (loadingData()) {
      <div class="empty-state"><mat-spinner diameter="40"></mat-spinner></div>
    } @else {
      <div class="card form-card">
        <form [formGroup]="form" (ngSubmit)="onSubmit()">

          <div class="form-section">
            <h3 class="form-section-title">Dados Pessoais</h3>
            <div class="form-row">
              <mat-form-field appearance="outline" class="form-full">
                <mat-label>Nome completo</mat-label>
                <mat-icon matPrefix>person</mat-icon>
                <input matInput formControlName="nome" maxlength="50">
                @if (form.get('nome')?.hasError('required') && form.get('nome')?.touched) {
                  <mat-error>Nome é obrigatório</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>CPF (apenas números)</mat-label>
                <mat-icon matPrefix>badge</mat-icon>
                <input matInput formControlName="cpf" maxlength="11" placeholder="12345678901">
                @if (form.get('cpf')?.hasError('pattern') && form.get('cpf')?.touched) {
                  <mat-error>CPF deve ter 11 dígitos</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Telefone (apenas números)</mat-label>
                <mat-icon matPrefix>phone</mat-icon>
                <input matInput formControlName="telefone" maxlength="11" placeholder="11999887766">
                @if (form.get('telefone')?.hasError('pattern') && form.get('telefone')?.touched) {
                  <mat-error>Telefone deve ter 10 ou 11 dígitos</mat-error>
                }
              </mat-form-field>
            </div>
          </div>

          <div class="form-section">
            <h3 class="form-section-title">Endereço</h3>
            <div class="form-row">
              <mat-form-field appearance="outline" class="form-full">
                <mat-label>Endereço</mat-label>
                <mat-icon matPrefix>home</mat-icon>
                <input matInput formControlName="endereco" maxlength="120">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Setor / Bairro</mat-label>
                <input matInput formControlName="setor" maxlength="50">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>CEP (apenas números)</mat-label>
                <input matInput formControlName="cep" maxlength="8" placeholder="74000000">
                @if (form.get('cep')?.hasError('pattern') && form.get('cep')?.touched) {
                  <mat-error>CEP deve ter 8 dígitos</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Cidade</mat-label>
                <input matInput formControlName="cidade" maxlength="20">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Estado</mat-label>
                <mat-select formControlName="estado">
                  @for (uf of estados; track uf) {
                    <mat-option [value]="uf">{{ uf }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>
            </div>
          </div>

          <div class="form-actions">
            <a mat-stroked-button routerLink="/clientes">Cancelar</a>
            <button mat-flat-button color="primary" type="submit"
              [disabled]="form.invalid || saving()">
              @if (saving()) { <mat-spinner diameter="18" style="margin-right:8px"></mat-spinner> }
              <mat-icon>{{ isEditing() ? 'save' : 'add' }}</mat-icon>
              {{ isEditing() ? 'Salvar Alterações' : 'Cadastrar Cliente' }}
            </button>
          </div>

        </form>
      </div>
    }
  `,
  styles: [`
    .form-card { max-width: 760px; }
    .form-section { margin-bottom: 28px; }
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
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      padding-top: 16px;
      border-top: 1px solid var(--border);
      button, a { display: flex; align-items: center; gap: 6px; }
    }
    mat-form-field { width: 100%; }
  `]
})
export class ClienteFormComponent implements OnInit {
  form!: FormGroup;
  isEditing = signal(false);
  loadingData = signal(false);
  saving = signal(false);
  estados = ESTADOS_BR;
  private clienteId?: string;

  constructor(
    private fb: FormBuilder,
    private service: ClienteService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.buildForm();
    this.clienteId = this.route.snapshot.params['id'];
    if (this.clienteId) {
      this.isEditing.set(true);
      this.loadingData.set(true);
      this.service.findById(this.clienteId).subscribe({
        next: (c) => { this.form.patchValue(c); this.loadingData.set(false); },
        error: () => {
          this.snackBar.open('Erro ao carregar cliente', 'Fechar', { duration: 3000 });
          this.router.navigate(['/clientes']);
        }
      });
    }
  }

  buildForm(): void {
    this.form = this.fb.group({
      nome:     ['', [Validators.required, Validators.maxLength(50)]],
      cpf:      ['', [Validators.required, Validators.pattern(/^\d{11}$/)]],
      telefone: ['', [Validators.required, Validators.pattern(/^\d{10,11}$/)]],
      endereco: ['', [Validators.required, Validators.maxLength(120)]],
      setor:    ['', [Validators.required, Validators.maxLength(50)]],
      cidade:   ['', [Validators.required, Validators.maxLength(20)]],
      estado:   ['', [Validators.required, Validators.pattern(/^[A-Z]{2}$/)]],
      cep:      ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
    });
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    const dto = this.form.value;
    const op = this.isEditing()
      ? this.service.update(this.clienteId!, dto)
      : this.service.insert(dto);

    op.subscribe({
      next: () => {
        this.snackBar.open(
          this.isEditing() ? 'Cliente atualizado!' : 'Cliente cadastrado!',
          'OK', { duration: 3000 }
        );
        this.router.navigate(['/clientes']);
      },
      error: (err) => {
        const msg = err?.error?.message ?? 'Erro ao salvar cliente';
        this.snackBar.open(msg, 'Fechar', { duration: 4000 });
        this.saving.set(false);
      }
    });
  }
}
