import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-forgot-username',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatCardModule,
    MatIconModule
  ],
  template: `
    <div class="auth-container">
      <mat-card class="auth-card">
        <mat-card-header>
          <mat-card-title class="card-title">Forgot Username</mat-card-title>
          <mat-card-subtitle class="card-subtitle">Enter your email address to recover your username.</mat-card-subtitle>
        </mat-card-header>
        
        <mat-card-content>
          <form [formGroup]="usernameForm" (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email</mat-label>
              <input matInput type="email" formControlName="email" required>
              <mat-error *ngIf="usernameForm.get('email')?.hasError('required')">
                Email is required
              </mat-error>
              <mat-error *ngIf="usernameForm.get('email')?.hasError('email')">
                Please enter a valid email
              </mat-error>
            </mat-form-field>

            <button 
              mat-raised-button 
              color="primary" 
              type="submit" 
              class="full-width recover-button"
              [disabled]="usernameForm.invalid || loading"
            >
              <span class="button-text">{{ loading ? 'Sending...' : 'Recover Username' }}</span>
            </button>
          </form>

          <!-- Success Message -->
          <div *ngIf="successMessage" class="success-message">
            {{ successMessage }}
          </div>
        </mat-card-content>
        
        <mat-card-actions>
          <p class="text-center">
            <a routerLink="/login" class="link">Back to Login</a>
          </p>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .auth-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: calc(100vh - 100px);
      padding: 10px 20px;
      background-color: var(--background-color);
      background-image: linear-gradient(135deg, var(--background-color) 0%, var(--card-background-alt) 100%);
    }
    
    .auth-card {
      width: 100%;
      max-width: 400px;
      background-color: var(--card-background);
      color: var(--text-color);
      box-shadow: 0 8px 24px var(--shadow-color);
      border-radius: 12px;
      padding: 24px;
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      animation: fadeInUp 0.5s ease-out forwards;
    }
    
    .auth-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 12px 28px var(--shadow-color);
    }
    
    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }
    
    .text-center {
      text-align: center;
      margin: 0;
      color: var(--text-color);
    }
    
    .link {
      color: var(--primary-color);
      text-decoration: none;
      font-weight: 500;
      transition: color 0.2s ease;
    }
    
    .link:hover {
      color: var(--primary-color-dark);
      text-decoration: none;
    }
    
    .submit-button {
      margin-top: 20px;
      height: 48px;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 600;
      letter-spacing: 0.5px;
      box-shadow: 0 4px 12px rgba(var(--primary-color-rgb), 0.3);
      transition: all 0.3s ease;
      
      .button-text {
        color: white !important;
      }
    }

    .submit-button:hover:not([disabled]) {
      transform: translateY(-2px);
      box-shadow: 0 6px 16px rgba(var(--primary-color-rgb), 0.4);
    }

    .back-to-login {
      margin-top: 16px;
    }

    .success-message {
      color: var(--success-color);
      background-color: var(--success-color-bg);
      padding: 16px;
      border-radius: 8px;
      margin-bottom: 16px;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .error-message {
      color: var(--error-color);
      background-color: var(--error-color-bg);
      padding: 16px;
      border-radius: 8px;
      margin-bottom: 16px;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    ::ng-deep .mat-mdc-card-title {
      color: var(--text-color);
    }

    ::ng-deep .mat-mdc-card-subtitle {
      color: var(--text-muted);
    }
    
    .card-title {
      color: var(--text-color) !important;
      font-size: 1.8rem;
      font-weight: 700;
      margin-bottom: 8px;
      letter-spacing: -0.5px;
    }
    
    .card-subtitle {
      color: var(--text-muted) !important;
      font-size: 1rem;
      margin-bottom: 24px;
    }

    ::ng-deep .mat-mdc-form-field {
      width: 100%;
    }

    ::ng-deep .mat-mdc-text-field-wrapper {
      background-color: var(--input-bg);
      border-radius: 8px;
    }

    ::ng-deep .mat-mdc-form-field-label {
      color: var(--text-muted) !important;
      transform: translateX(8px) !important;
      text-decoration: none !important;
    }

    ::ng-deep .auth-container .mat-mdc-form-field.mat-focused .mat-mdc-form-field-label {
      color: var(--primary-color) !important;
      transform: translateX(12px) !important;
      text-decoration: none !important;
    }

    ::ng-deep .auth-container .mdc-floating-label--float-above {
      text-decoration: none !important;
    }

    ::ng-deep .auth-container .mat-mdc-input-element {
      color: var(--text-color) !important;
      padding: 12px 8px !important; /* Increased vertical padding for better centering */
      line-height: normal !important;
    }

    ::ng-deep .auth-container .mdc-notched-outline__notch {
      border-top: none !important; /* Remove top border to prevent strikethrough effect */
    }

    ::ng-deep .mat-mdc-form-field-focus-overlay {
      background-color: transparent;
    }

    ::ng-deep .mdc-notched-outline__leading,
    ::ng-deep .mdc-notched-outline__notch,
    ::ng-deep .mdc-notched-outline__trailing {
      border-color: var(--border-color) !important;
      transition: border-color 0.2s ease;
    }
    
    ::ng-deep .mdc-notched-outline__leading {
      border-width: 1.5px !important;
      border-radius: 4px 0 0 4px !important;
    }
    
    ::ng-deep .mdc-notched-outline__notch,
    ::ng-deep .mdc-notched-outline__trailing {
      border-width: 1.5px !important;
    }

    ::ng-deep .mat-mdc-form-field-infix {
      padding: 8px 0 !important; /* Reduced padding */
      padding-left: 8px !important;
    }

    ::ng-deep .mat-mdc-input-element {
      color: var(--text-color) !important;
      padding: 4px 8px !important; /* Reduced padding */
    }

    /* Remove the duplicate selectors and keep only the necessary styles */
    ::ng-deep .auth-container .mdc-notched-outline__leading,
    ::ng-deep .auth-container .mdc-notched-outline__notch,
    ::ng-deep .auth-container .mdc-notched-outline__trailing {
    border-color: var(--border-color) !important;
    border-width: 1px !important;
    border-style: solid !important;
    /* Add this to ensure no gaps between segments */
    border-right-style: none !important;
    border-left-style: none !important;
    }
    
    /* Fix the first and last segments to have proper borders */
    ::ng-deep .auth-container .mdc-notched-outline__leading {
    border-left-style: solid !important;
    border-radius: 4px 0 0 4px !important;
    }
    
    ::ng-deep .auth-container .mdc-notched-outline__trailing {
    border-right-style: solid !important;
    border-radius: 0 4px 4px 0 !important;
    }
    
    /* Ensure consistent focus styling */
    ::ng-deep .auth-container .mat-mdc-form-field.mat-focused .mdc-notched-outline__leading,
    ::ng-deep .auth-container .mat-mdc-form-field.mat-focused .mdc-notched-outline__notch,
    ::ng-deep .auth-container .mat-mdc-form-field.mat-focused .mdc-notched-outline__trailing {
    border-color: var(--primary-color) !important;
    border-width: 1px !important;
    border-style: solid !important;
    /* Add this to ensure no gaps between segments */
    border-right-style: none !important;
    border-left-style: none !important;
    }
    
    /* Fix the first and last segments to have proper borders when focused */
    ::ng-deep .auth-container .mat-mdc-form-field.mat-focused .mdc-notched-outline__leading {
    border-left-style: solid !important;
    }
    
    ::ng-deep .auth-container .mat-mdc-form-field.mat-focused .mdc-notched-outline__trailing {
    border-right-style: solid !important;
    }

    ::ng-deep .mat-mdc-form-field.mat-focused .mdc-notched-outline__notch,
    ::ng-deep .mat-mdc-form-field.mat-focused .mdc-notched-outline__trailing {
      border-width: 2px !important;
    }

    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .recover-button {
      margin-top: 10px;
      .button-text {
        color: white !important;
      }
    }

    .success-message {
      margin-top: 16px;
      padding: 12px;
      background-color: rgba(76, 175, 80, 0.1);
      color: #4caf50;
      border-radius: 4px;
      text-align: center;
    }

    ::ng-deep .mat-mdc-card-title {
      color: var(--text-color);
    }

    ::ng-deep .mat-mdc-card-subtitle {
      color: var(--text-muted);
    }
    
    .card-title {
      color: var(--text-color) !important;
      font-size: 1.5rem;
      margin-bottom: 8px;
    }
    
    .card-subtitle {
      color: var(--text-muted) !important;
    }

    ::ng-deep .mat-mdc-form-field {
      width: 100%;
    }

    ::ng-deep .mat-mdc-text-field-wrapper {
      background-color: var(--input-bg);
      border-radius: 6px;
      padding: 0 !important;
    }

    ::ng-deep .mat-mdc-form-field-infix {
      padding-left: 0 !important;
    }

    ::ng-deep .mat-mdc-input-element {
      color: var(--text-color);
      padding: 12px 16px;
    }

    ::ng-deep .mat-mdc-form-field-label {
      color: var(--text-muted);
    }
  `]
})
export class ForgotUsernameComponent {
  usernameForm: FormGroup;
  loading = false;
  successMessage = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private snackBar: MatSnackBar,
    private authService: AuthService
  ) {
    this.usernameForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  onSubmit(): void {
    if (this.usernameForm.valid) {
      this.loading = true;
      
      this.authService.recoverUsername(this.usernameForm.value.email).subscribe({
        next: () => {
          this.loading = false;
          this.successMessage = 'Your username has been sent to your email. Please check your inbox.';
          this.usernameForm.reset();
        },
        error: (error) => {
          this.loading = false;
          this.snackBar.open('Failed to recover username. Please try again.', 'Close', { duration: 5000 });
          // console.error('Username recovery error:', error);
        }
      });
    }
  }
}