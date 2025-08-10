import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/services/auth.service';
import { CommonModule } from '@angular/common';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-auth-callback',
  standalone: true,
  imports: [
    CommonModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="callback-container">
      <div class="spinner-container" *ngIf="loading">
        <mat-spinner diameter="50"></mat-spinner>
        <p>Processing authentication...</p>
      </div>
      <div class="error-container" *ngIf="errorMessage">
        <p>{{ errorMessage }}</p>
        <button (click)="navigateToLogin()">Back to Login</button>
      </div>
    </div>
  `,
  styles: [`
    .callback-container {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
      background-color: #f5f5f5;
    }
    
    .spinner-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
    
    .spinner-container p {
      margin-top: 20px;
      font-size: 16px;
      color: #555;
    }
    
    .error-container {
      text-align: center;
      padding: 20px;
      background-color: white;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    }
    
    .error-container p {
      color: #f44336;
      margin-bottom: 20px;
    }
    
    button {
      background-color: #3f51b5;
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
      transition: background-color 0.3s;
    }
    
    button:hover {
      background-color: #303f9f;
    }
  `]
})
export class AuthCallbackComponent implements OnInit {
  loading = true;
  errorMessage = '';
  
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) {}
  
  ngOnInit(): void {
    // Get the code from the URL query parameters
    this.route.queryParams.subscribe(params => {
      const code = params['code'];
      
      if (code) {
        this.handleGitHubCallback(code);
      } else {
        this.loading = false;
        this.errorMessage = 'Authentication failed. No authorization code received.';
      }
    });
  }
  
  private handleGitHubCallback(code: string): void {
    // Exchange the code for an access token through your backend
    this.authService.externalLogin('GitHub', code).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success) {
          this.router.navigate(['/']);
        } else {
          this.errorMessage = response.message || 'Authentication failed';
        }
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = 'Authentication failed. Please try again.';
        // console.error('GitHub authentication error:', error);
      }
    });
  }
  
  navigateToLogin(): void {
    this.router.navigate(['/login']);
  }
}