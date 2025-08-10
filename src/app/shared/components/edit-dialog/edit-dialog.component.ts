import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { Router } from '@angular/router';

export interface EditDialogData {
  postId: number;
  title: string;
  message: string;
  confirmButtonText: string;
  cancelButtonText: string;
}

@Component({
  selector: 'app-edit-dialog',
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
        <button mat-button color="primary" [mat-dialog-close]="true" class="confirm-button">{{ data.confirmButtonText }}</button>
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
      color: var(--primary-color);
    }
  `]
})
export class EditDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<EditDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: EditDialogData,
    private router: Router
  ) {}

  navigateToEdit(): void {
    this.router.navigate(['/edit-post', this.data.postId]);
  }
}