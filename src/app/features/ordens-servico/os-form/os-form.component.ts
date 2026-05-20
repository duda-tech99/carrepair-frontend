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
import { forkJoin } from 'rxjs';
import { OrdemServicoService } from '../../../core/services/ordem-servico.service';
import { ClienteService } from '../../../core/services/cliente.service';
import { VeiculoService } from '../../../core/services/veiculo.service';
import { Cliente } from '../../../core/models/cliente.model';
import { Veiculo } from '../../../core/models/veiculo.model';
import { STATUS_OS_LABELS, StatusOS } from '../../../core/models/ordem-servico.model';

@Component({
  selector: 'app-os-form',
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
        <a mat-icon-button routerLink="/ordens-servico"><mat-icon>arrow_back</mat-icon></a>
        <h1 class="page-title">{{ isEditing() ? 'Editar' : 'Nova' }} <span>OS</span></h1>
      </div>
    </div>

    @if (loadingData()) {
      <div class="empty-state"><mat-spinner diameter="40"></mat-spinner></div>
    } @else {
      <div class="card" style="max-width:760px;">
        <form [formGroup]="form" (ngSubmit)="onSubmit()">

          <div class="form-section">
            <h3 class="form-section-title">Vínculo</h3>
            <div class="form-row">
              <mat-form-field appearance="outline">
                <mat-label>Cliente</mat-label>
                <mat-icon matPrefix>person</mat-icon>
                <mat-select formControlName="clienteId">
                  @for (c of clientes; track c.id) {
                    <mat-option [value]="c.id">{{ c.nome }}</mat-option>
                  }
                </mat-select>
                @if (form.get('clienteId')?.hasError('required') && form.get('clienteId')?.touched) {
                  <mat-error>Cliente é obrigatório</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Veículo</mat-label>
                <mat-icon matPrefix>directions_car</mat-icon>
                <mat-select formControlName="veiculoId">
                  @for (v of veiculos; track v.id) {
                    <mat-option [value]="v.id">{{ v.placa }} — {{ v.marca }} {{ v.modelo }}</mat-option>
                  }
                </mat-select>
                @if (form.get('veiculoId')?.hasError('required') && form.get('veiculoId')?.touched) {
                  <mat-error>Veículo é obrigatório</mat-error>
                }
              </mat-form-field>
            </div>
          </div>

          <div class="form-section">
            <h3 class="form-section-title">Detalhes</h3>
            <div class="form-row">
              <mat-form-field appearance="outline" class="form-full">
                <mat-label>Problema</mat-label>
                <textarea matInput formControlName="problema" rows="3" maxlength="120"></textarea>
                @if (form.get('problema')?.hasError('required') && form.get('problema')?.touched) {
                  <mat-error>Descrição do problema é obrigatória</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline" class="form-full">
                <mat-label>Observações</mat-label>
                <textarea matInput formControlName="observacao" rows="2" maxlength="100"></textarea>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Status</mat-label>
                <mat-select formControlName="status">
                  @for (s of statusList; track s.value) {
                    <mat-option [value]="s.value">{{ s.label }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>
            </div>
          </div>

          <div class="form-section">
            <h3 class="form-section-title">Datas</h3>
            <div class="form-row">
              <mat-form-field appearance="outline">
                <mat-label>Data de Entrada</mat-label>
                <input matInput [matDatepicker]="pickerEntrada" formControlName="dataEntrada">
                <mat-datepicker-toggle matSuffix [for]="pickerEntrada"></mat-datepicker-toggle>
                <mat-datepicker #pickerEntrada></mat-datepicker>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Data de Saída</mat-label>
                <input matInput [matDatepicker]="pickerSaida" formControlName="dataSaida">
                <mat-datepicker-toggle matSuffix [for]="pickerSaida"></mat-datepicker-toggle>
                <mat-datepicker #pickerSaida></mat-datepicker>
              </mat-form-field>
            </div>
          </div>

          <div class="form-actions">
            <a mat-stroked-button routerLink="/ordens-servico">Cancelar</a>
            <button mat-flat-button color="primary" type="submit"
              [disabled]="form.invalid || saving()">
              @if (saving()) { <mat-spinner diameter="18" style="margin-right:8px"></mat-spinner> }
              <mat-icon>{{ isEditing() ? 'save' : 'add' }}</mat-icon>
              {{ isEditing() ? 'Salvar' : 'Abrir OS' }}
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
export class OsFormComponent implements OnInit {
  form!: FormGroup;
  isEditing = signal(false);
  loadingData = signal(true);
  saving = signal(false);
  clientes: Cliente[] = [];
  veiculos: Veiculo[] = [];
  statusList = Object.entries(STATUS_OS_LABELS).map(([value, label]) => ({ value: value as StatusOS, label }));
  private osId?: string;

  constructor(
    private fb: FormBuilder,
    private service: OrdemServicoService,
    private clienteService: ClienteService,
    private veiculoService: VeiculoService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.buildForm();
    forkJoin({
      clientes: this.clienteService.findAll(0, 200),
      veiculos: this.veiculoService.findAll(0, 200),
    }).subscribe(res => {
      this.clientes = res.clientes.content;
      this.veiculos = res.veiculos.content;

      this.osId = this.route.snapshot.params['id'];
      if (this.osId) {
        this.isEditing.set(true);
        this.service.findById(this.osId).subscribe({
          next: os => {
            this.form.patchValue({
              ...os,
              dataEntrada: os.dataEntrada ? new Date(os.dataEntrada) : null,
              dataSaida: os.dataSaida ? new Date(os.dataSaida) : null,
            });
            this.loadingData.set(false);
          },
          error: () => { this.snackBar.open('Erro ao carregar OS', 'Fechar', { duration: 3000 }); this.router.navigate(['/ordens-servico']); }
        });
      } else {
        this.loadingData.set(false);
      }
    });
  }

  buildForm(): void {
    this.form = this.fb.group({
      clienteId:   ['', Validators.required],
      veiculoId:   ['', Validators.required],
      status:      ['ABERTA', Validators.required],
      problema:    ['', [Validators.required, Validators.maxLength(120)]],
      observacao:  ['', Validators.maxLength(100)],
      dataEntrada: [new Date(), Validators.required],
      dataSaida:   [null],
    });
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    const raw = this.form.value;
    const dto = {
      ...raw,
      dataEntrada: raw.dataEntrada ? new Date(raw.dataEntrada).toISOString() : null,
      dataSaida:   raw.dataSaida   ? new Date(raw.dataSaida).toISOString()   : null,
    };
    const op = this.isEditing() ? this.service.update(this.osId!, dto) : this.service.insert(dto);
    op.subscribe({
      next: () => {
        this.snackBar.open(this.isEditing() ? 'OS atualizada!' : 'OS criada!', 'OK', { duration: 3000 });
        this.router.navigate(['/ordens-servico']);
      },
      error: err => {
        this.snackBar.open(err?.error?.message ?? 'Erro ao salvar', 'Fechar', { duration: 4000 });
        this.saving.set(false);
      }
    });
  }
}
