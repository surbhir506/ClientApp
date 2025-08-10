import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmButtonText: string;
  cancelButtonText: string;
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule
  ],
  template: `
    <div class="dialog-container">
      <h2 mat-dialog-title>{{ data.title }}</h2>
      <mat-dialog-content>
        <p>{{ data.message }}</p>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button mat-dialog-close class="cancel-button">{{ data.cancelButtonText }}</button>
        <button mat-button color="warn" [mat-dialog-close]="true" class="confirm-button">{{ data.confirmButtonText }}</button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-container {
      color: var(--text-color);
      background-color: var(--card-background);
      border-radius: 8px;
      padding: 8px;
      transition: background-color 0.3s ease, color 0.3s ease;
    }

    mat-dialog-title {
      color: var(--text-color);
    }

    mat-dialog-content {
      padding: 20px 0;
      color: var(--text-color);
    }
    
    mat-dialog-actions {
      padding-bottom: 16px;
    }

    .cancel-button {
      color: var(--text-color);
    }

    .confirm-button {
      color: var(--error-color);
    }
  `]
})
export class ConfirmDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData
  ) {}
}