import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ServicoService } from '../../../core/services/servico.service';
import { OrdemServicoService } from '../../../core/services/ordem-servico.service';
import { OrdemServico } from '../../../core/models/ordem-servico.model';

@Component({
  selector: 'app-servico-form',
  standalone: true,
  imports: [
    CommonModule, RouterLink, ReactiveFormsModule,
    MatButtonModule, MatIconModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatDatepickerModule,
    MatNativeDateModule, MatSnackBarModule, MatProgressSpinnerModule
  ],
  template: `
    <div class="page-header">
      <div style="display:flex; align-items:center; gap:12px;">
        <a mat-icon-button routerLink="/servicos"><mat-icon>arrow_back</mat-icon></a>
        <h1 class="page-title">{{ isEditing() ? 'Editar' : 'Novo' }} <span>Serviço</span></h1>
      </div>
    </div>

    @if (loadingData()) {
      <div class="empty-state"><mat-spinner diameter="40"></mat-spinner></div>
    } @else {
      <div class="card" style="max-width:720px;">
        <form [formGroup]="form" (ngSubmit)="onSubmit()">

          <div class="form-section">
            <h3 class="form-section-title">Ordem de Serviço vinculada</h3>
            <div class="form-row">
              <mat-form-field appearance="outline" class="form-full">
                <mat-label>Ordem de Serviço</mat-label>
                <mat-select formControlName="osId">
                  @for (os of ordensServico; track os.id) {
                    <mat-option [value]="os.id">
                      OS #{{ os.id.slice(-6).toUpperCase() }} — {{ os.problema | slice:0:50 }}
                    </mat-option>
                  }
                </mat-select>
                @if (form.get('osId')?.hasError('required') && form.get('osId')?.touched) {
                  <mat-error>OS é obrigatória</mat-error>
                }
              </mat-form-field>
            </div>
          </div>

          <div class="form-section">
            <h3 class="form-section-title">Dados do Serviço</h3>
            <div class="form-row">
              <mat-form-field appearance="outline" class="form-full">
                <mat-label>Descrição</mat-label>
                <textarea matInput formControlName="descricao" rows="3" maxlength="120"></textarea>
                @if (form.get('descricao')?.hasError('required') && form.get('descricao')?.touched) {
                  <mat-error>Descrição é obrigatória</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Mecânico responsável</mat-label>
                <mat-icon matPrefix>engineering</mat-icon>
                <input matInput formControlName="mecanico" maxlength="40">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Valor (R$)</mat-label>
                <mat-icon matPrefix>attach_money</mat-icon>
                <input matInput type="number" formControlName="valor" min="0.01" step="0.01">
                @if (form.get('valor')?.hasError('min') && form.get('valor')?.touched) {
                  <mat-error>Valor deve ser maior que zero</mat-error>
                }
              </mat-form-field>
            </div>
          </div>

          <div class="form-section">
            <h3 class="form-section-title">Horários</h3>
            <div class="form-row">
              <mat-form-field appearance="outline">
                <mat-label>Data/Hora de Início</mat-label>
                <input matInput type="datetime-local" formControlName="dataHoraInicio">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Data/Hora de Término</mat-label>
                <input matInput type="datetime-local" formControlName="dataHoraTermino">
              </mat-form-field>
            </div>
          </div>

          <div class="form-actions">
            <a mat-stroked-button routerLink="/servicos">Cancelar</a>
            <button mat-flat-button color="primary" type="submit"
              [disabled]="form.invalid || saving()">
              @if (saving()) { <mat-spinner diameter="18" style="margin-right:8px"></mat-spinner> }
              <mat-icon>{{ isEditing() ? 'save' : 'add' }}</mat-icon>
              {{ isEditing() ? 'Salvar' : 'Cadastrar Serviço' }}
            </button>
          </div>
        </form>
      </div>
    }
  `,
  styles: [`
    .form-section { margin-bottom: 28px; }
    .form-section-title {
      font-family: var(--font-display);
      font-size: 1rem; font-weight: 700;
      text-transform: uppercase; letter-spacing: .06em;
      color: var(--text-3); margin: 0 0 16px;
      padding-bottom: 8px; border-bottom: 1px solid var(--border);
    }
    .form-actions {
      display: flex; gap: 12px; justify-content: flex-end;
      padding-top: 16px; border-top: 1px solid var(--border);
      button, a { display: flex; align-items: center; gap: 6px; }
    }
    mat-form-field { width: 100%; }
  `]
})
export class ServicoFormComponent implements OnInit {
  form!: FormGroup;
  isEditing = signal(false);
  loadingData = signal(true);
  saving = signal(false);
  ordensServico: OrdemServico[] = [];
  private servicoId?: string;

  constructor(
    private fb: FormBuilder,
    private service: ServicoService,
    private osService: OrdemServicoService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.buildForm();
    this.osService.findAll(0, 200).subscribe(res => {
      this.ordensServico = res.content;

      this.servicoId = this.route.snapshot.params['id'];
      if (this.servicoId) {
        this.isEditing.set(true);
        this.service.findById(this.servicoId).subscribe({
          next: s => {
            this.form.patchValue({
              ...s,
              dataHoraInicio: s.dataHoraInicio ? this.toDatetimeLocal(s.dataHoraInicio) : '',
              dataHoraTermino: s.dataHoraTermino ? this.toDatetimeLocal(s.dataHoraTermino) : '',
            });
            this.loadingData.set(false);
          },
          error: () => { this.snackBar.open('Erro ao carregar', 'Fechar', { duration: 3000 }); this.router.navigate(['/servicos']); }
        });
      } else {
        this.loadingData.set(false);
      }
    });
  }

  buildForm(): void {
    const now = this.toDatetimeLocal(new Date().toISOString());
    this.form = this.fb.group({
      osId:           ['', Validators.required],
      descricao:      ['', [Validators.required, Validators.maxLength(120)]],
      mecanico:       ['', [Validators.required, Validators.maxLength(40)]],
      valor:          [null, [Validators.required, Validators.min(0.01)]],
      dataHoraInicio: [now, Validators.required],
      dataHoraTermino: [null],
    });
  }

  private toDatetimeLocal(iso: string): string {
    return new Date(iso).toISOString().slice(0, 16);
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    const raw = this.form.value;
    const dto = {
      ...raw,
      dataHoraInicio: raw.dataHoraInicio ? new Date(raw.dataHoraInicio).toISOString() : null,
      dataHoraTermino: raw.dataHoraTermino ? new Date(raw.dataHoraTermino).toISOString() : null,
    };
    const op = this.isEditing() ? this.service.update(this.servicoId!, dto) : this.service.insert(dto);
    op.subscribe({
      next: () => {
        this.snackBar.open(this.isEditing() ? 'Serviço atualizado!' : 'Serviço cadastrado!', 'OK', { duration: 3000 });
        this.router.navigate(['/servicos']);
      },
      error: err => {
        this.snackBar.open(err?.error?.message ?? 'Erro ao salvar', 'Fechar', { duration: 4000 });
        this.saving.set(false);
      }
    });
  }
}
