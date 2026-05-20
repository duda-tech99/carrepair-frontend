import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="dialog-wrap">
      <div class="dialog-icon" [class.danger]="data.danger">
        <mat-icon>{{ data.danger ? 'warning' : 'help_outline' }}</mat-icon>
      </div>
      <h2 mat-dialog-title>{{ data.title }}</h2>
      <mat-dialog-content>
        <p>{{ data.message }}</p>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-stroked-button (click)="dialogRef.close(false)">
          {{ data.cancelLabel || 'Cancelar' }}
        </button>
        <button mat-flat-button
          [color]="data.danger ? 'warn' : 'primary'"
          (click)="dialogRef.close(true)">
          {{ data.confirmLabel || 'Confirmar' }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-wrap { padding: 8px; min-width: 320px; }
    .dialog-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 52px; height: 52px;
      border-radius: 50%;
      background: rgba(249,115,22,.15);
      margin-bottom: 16px;
      mat-icon { color: #f97316; font-size: 28px; width: 28px; height: 28px; }
      &.danger { background: rgba(239,68,68,.15); mat-icon { color: #ef4444; } }
    }
    h2 { margin: 0 0 4px; font-family: 'Barlow Condensed', sans-serif;
         font-size: 1.4rem; letter-spacing: .04em; text-transform: uppercase; }
    p { color: #94a3b8; margin: 0; }
    mat-dialog-actions { gap: 8px; padding-top: 16px; }
  `]
})
export class ConfirmDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData
  ) {}
}
