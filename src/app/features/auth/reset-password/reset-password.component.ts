import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-reset-password',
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
          <mat-card-title>Reset Password</mat-card-title>
        </mat-card-header>
        
        <mat-card-content>
          <div *ngIf="successMessage" class="success-message">
            {{ successMessage }}
            <div class="auth-links">
              <button mat-raised-button color="primary" routerLink="/login" class="back-button">Back to Login</button>
            </div>
          </div>
          
          <form *ngIf="!successMessage" [formGroup]="resetForm" (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>New Password</mat-label>
              <input 
                matInput 
                [type]="hidePassword ? 'password' : 'text'" 
                formControlName="password"
                required
              >
              <button 
                type="button" 
                mat-icon-button 
                matSuffix 
                (click)="hidePassword = !hidePassword"
              >
                <mat-icon>{{ hidePassword ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              <mat-error *ngIf="resetForm.get('password')?.hasError('required')">Password is required</mat-error>
              <mat-error *ngIf="resetForm.get('password')?.hasError('minlength')">Password must be at least 6 characters</mat-error>
            </mat-form-field>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Confirm Password</mat-label>
              <input 
                matInput 
                [type]="hideConfirmPassword ? 'password' : 'text'" 
                formControlName="confirmPassword"
                required
              >
              <button 
                type="button" 
                mat-icon-button 
                matSuffix 
                (click)="hideConfirmPassword = !hideConfirmPassword"
              >
                <mat-icon>{{ hideConfirmPassword ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              <mat-error *ngIf="resetForm.get('confirmPassword')?.hasError('required')">Confirm password is required</mat-error>
              <mat-error *ngIf="resetForm.get('confirmPassword')?.hasError('passwordMismatch')">Passwords do not match</mat-error>
            </mat-form-field>
            
            <div class="form-actions">
              <button 
                mat-raised-button 
                color="primary" 
                type="submit" 
                [disabled]="resetForm.invalid || loading"
                class="submit-button"
              >
                {{ loading ? 'Resetting...' : 'Reset Password' }}
              </button>
            </div>
          </form>
        </mat-card-content>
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
      border-radius: 6px;
      padding: 0 !important;
    }

    ::ng-deep .mat-mdc-form-field-infix {
      padding: 8px 0 !important; /* Reduced padding */
      padding-left: 8px !important;
    }

    ::ng-deep .mat-mdc-input-element {
      color: var(--text-color) !important;
      padding: 4px 8px !important; /* Reduced padding */
    }

    /* Fix for the blue vertical line */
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

    /* Ensure the outline is consistent when focused */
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

    ::ng-deep .mat-mdc-form-field.mat-focused .mdc-notched-outline__leading,
    ::ng-deep .mat-mdc-form-field.mat-focused .mdc-notched-outline__notch,
    ::ng-deep .mat-mdc-form-field.mat-focused .mdc-notched-outline__trailing {
      border-color: var(--primary-color) !important;
    }
    
    ::ng-deep .mat-mdc-form-field.mat-focused .mdc-notched-outline__notch,
    ::ng-deep .mat-mdc-form-field.mat-focused .mdc-notched-outline__trailing {
      border-width: 2px !important;
    }

    ::ng-deep .auth-container .mat-mdc-form-field-label {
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

    ::ng-deep .mat-mdc-form-field.mat-focused .mdc-notched-outline__leading,
    ::ng-deep .mat-mdc-form-field.mat-focused .mdc-notched-outline__notch,
    ::ng-deep .mat-mdc-form-field.mat-focused .mdc-notched-outline__trailing {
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

    mat-card-header {
      margin-bottom: 20px;
    }
    
    mat-card-title {
      font-size: 24px;
      margin: 16px 0;
      color: #333;
      text-align: center;
      width: 100%;
    }
    
    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }
    
    .form-actions {
      display: flex;
      justify-content: center;
      margin-top: 24px;
    }
    
    .submit-button {
      width: 100%;
      padding: 8px;
      font-size: 16px;
    }
    
    .auth-links {
      margin-top: 24px;
      text-align: center;
    }
    
    .back-button {
      min-width: 150px;
      padding: 8px 16px;
      font-size: 16px;
      font-weight: 500;
      border-radius: 8px;
      transition: all 0.3s ease;
    }
    
    .back-button:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 16px rgba(var(--primary-color-rgb), 0.4);
    }
    
    .success-message {
      text-align: center;
      color: #4caf50;
      font-size: 16px;
      margin: 20px 0;
    }
  `]
})
export class ResetPasswordComponent implements OnInit {
  resetForm: FormGroup;
  loading = false;
  successMessage = '';
  token = '';
  hidePassword = true;
  hideConfirmPassword = true;
  
  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar,
    private authService: AuthService
  ) {
    this.resetForm = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }
  
  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.token = params['token'];
      if (!this.token) {
        this.snackBar.open('Invalid or expired token. Please request a new password reset.', 'Close', { duration: 5000 });
        this.router.navigate(['/forgot-password']);
      }
    });
  }
  
  passwordMatchValidator(formGroup: FormGroup) {
    const password = formGroup.get('password')?.value;
    const confirmPassword = formGroup.get('confirmPassword')?.value;
    
    if (password !== confirmPassword) {
      formGroup.get('confirmPassword')?.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    } else {
      formGroup.get('confirmPassword')?.setErrors(null);
      return null;
    }
  }
  
  onSubmit(): void {
    if (this.resetForm.valid && this.token) {
      this.loading = true;
      
      this.authService.resetPassword(this.token, this.resetForm.value.password).subscribe({
        next: () => {
          this.loading = false;
          this.successMessage = 'Your password has been reset successfully. You can now log in with your new password.';
          this.resetForm.reset();
        },
        error: (error) => {
          this.loading = false;
          this.snackBar.open('Failed to reset password. Please try again.', 'Close', { duration: 5000 });
          console.error('Password reset error:', error);
        }
      });
    }
  }
}