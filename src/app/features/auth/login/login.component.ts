import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/services/auth.service';
import { CommonModule } from '@angular/common';
import { environment } from '../../../../environments/environment';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-header">
          <h1 class="auth-title">Welcome Back</h1>
          <p class="auth-subtitle">Sign in to continue to DevForum</p>
        </div>
        
        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="auth-form">
          <mat-form-field appearance="outline">
            <mat-label>Email or Username</mat-label>
            <input matInput formControlName="email" type="text" autocomplete="email">
            <mat-error *ngIf="loginForm.get('email')?.hasError('required')">
              Email or username is required
            </mat-error>
          </mat-form-field>
          
          <mat-form-field appearance="outline">
            <mat-label>Password</mat-label>
            <input matInput formControlName="password" [type]="hidePassword ? 'password' : 'text'" autocomplete="current-password">
            <button mat-icon-button matSuffix (click)="togglePasswordVisibility($event)" tabindex="-1" type="button">
              <mat-icon>{{ hidePassword ? 'visibility_off' : 'visibility' }}</mat-icon>
            </button>
            <mat-error *ngIf="loginForm.get('password')?.hasError('required')">
              Password is required
            </mat-error>
          </mat-form-field>
          
          <div class="remember-forgot">
            <mat-checkbox color="primary" class="remember-me">Remember me</mat-checkbox>
            <a href="javascript:void(0)" (click)="onForgotPassword()" class="forgot-password">Forgot password?</a>
          </div>
          
          <button mat-flat-button color="primary" type="submit" class="auth-submit-btn" [disabled]="loginForm.invalid || loading">
            <mat-spinner diameter="20" *ngIf="loading"></mat-spinner>
            <span *ngIf="!loading">Sign In</span>
          </button>
          
          <div class="auth-divider">
            <span>OR</span>
          </div>
          
          <div class="social-login">
            <button mat-stroked-button type="button" class="social-btn google-btn" (click)="onSocialLogin('Google')">
              <img src="assets/icons/google.svg" alt="Google" class="social-icon">
              <span>Continue with Google</span>
            </button>
            <button mat-stroked-button type="button" class="social-btn github-btn" (click)="onSocialLogin('GitHub')">
              <img src="assets/icons/github.svg" alt="GitHub" class="social-icon">
              <span>Continue with GitHub</span>
            </button>
          </div>
          
          <div class="auth-footer">
            <span>Don't have an account?</span>
            <a routerLink="/register" class="auth-link">Sign up</a>
          </div>
        </form>
      </div>
    </div>
  `,
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  loginForm: FormGroup;
  loading = false;
  hidePassword = true;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.loginForm = this.fb.group({
      email: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  togglePasswordVisibility(event: Event): void {
    event.preventDefault();
    this.hidePassword = !this.hidePassword;
  }

  onSocialLogin(provider: string): void {
    this.loading = true;
    
    if (provider === 'Google') {
      this.initGoogleSignIn();
    } else if (provider === 'GitHub') {
      this.initGitHubSignIn();
    }
  }
  
  private initGoogleSignIn(): void {
    if (!(window as any).google) {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = () => {
        this.renderGoogleButton();
      };
      script.onerror = (error) => {
        console.error('Failed to load Google authentication script:', error);
        this.loading = false;
        this.authService.showError('Failed to load Google authentication. Please try again later.');
      };
      document.body.appendChild(script);
    } else {
      this.renderGoogleButton();
    }
  }
  
  private renderGoogleButton(): void {
    const clientId = environment.auth.google.clientId;
    const currentOrigin = window.location.origin;
    
    try {
      console.log('Initializing Google Sign-In with client ID:', clientId);
      console.log('Current origin:', currentOrigin);
      
      if ((window as any).google?.accounts?.id) {
        try {
          (window as any).google.accounts.id.cancel();
          console.log('Cancelled previous Google Sign-In state');
        } catch (e) {
          console.warn('Error cancelling previous Google Sign-In state:', e);
        }
      }
      
      (window as any).google.accounts.id.initialize({
        client_id: clientId,
        callback: this.handleGoogleCredentialResponse.bind(this),
        auto_select: false,
        cancel_on_tap_outside: true,
        use_fedcm_for_prompt: true, // Enable FedCM for One Tap
        use_fedcm_for_button: true, // Enable FedCM for Button flow
        itp_support: true, // Add support for Intelligent Tracking Prevention
        context: 'signin', // Specify the context (signin or signup)
        ux_mode: 'popup', // Use popup mode instead of redirect
        native_callback: (response: any) => {
          console.log('Native callback received:', response);
          this.handleGoogleCredentialResponse(response);
        },
        error_callback: (error: any) => {
          console.error('Google Sign-In error callback:', error);
          this.loading = false;
          this.authService.showError('Error during Google authentication. Please try again.');
        }
      });
      
      console.log('Google Sign-In initialized successfully');
      
      const googleButtonContainer = document.createElement('div');
      googleButtonContainer.id = 'google-signin-button';
      googleButtonContainer.style.display = 'none';
      document.body.appendChild(googleButtonContainer);
      
      (window as any).google.accounts.id.renderButton(
        document.getElementById('google-signin-button'),
        { theme: 'outline', size: 'large', type: 'standard' }
      );
      
      console.log('Google Sign-In button rendered');
      
      (window as any).google.accounts.id.prompt((notification: any) => {
        console.log('Google One Tap prompt notification:', notification);
        
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          const reason = notification.isNotDisplayed() ? 
                        notification.getNotDisplayedReason() : 
                        notification.getSkippedReason();
          
          // console.log('Google One Tap prompt not displayed or skipped. Reason:', reason);
          
          // if (notification.isNotDisplayed()) {
          //   switch(notification.getNotDisplayedReason()) {
          //     case 'browser_not_supported':
          //       console.log('Browser not supported for Google One Tap');
          //       break;
          //     case 'invalid_client':
          //       console.log('Invalid client ID for Google One Tap');
          //       break;
          //     case 'missing_client_id':
          //       console.log('Missing client ID for Google One Tap');
          //       break;
          //     case 'opt_out_or_no_session':
          //       console.log('User has opted out or has no Google session');
          //       break;
          //     case 'secure_http_required':
          //       console.log('Secure HTTP required for Google One Tap');
          //       break;
          //     case 'suppressed_by_user':
          //       console.log('Google One Tap has been suppressed by user');
          //       break;
          //     case 'unregistered_origin':
          //       console.log('Unregistered origin for Google One Tap');
          //       break;
          //     case 'unknown_reason':
          //       console.log('Unknown reason for Google One Tap not being displayed');
          //       break;
          //     default:
          //       console.log('Google One Tap not displayed for other reason');
          //   }
          // }
          
          this.loading = false;
          
          // Click the button manually as a fallback
          setTimeout(() => {
            const googleButton = document.getElementById('google-signin-button')?.querySelector('div[role="button"]') as HTMLElement;
            if (googleButton) {
              // console.log('Clicking Google Sign-In button as fallback');
              googleButton.click();
            } else {
              // console.error('Could not find Google Sign-In button element');
              this.snackBar.open('Could not initialize Google Sign-In. Please try again.', 'Close', { duration: 5000 });
            }
          }, 100);
        }
      });
    } catch (error) {
      // console.error('Error initializing Google Sign-In:', error);
      this.loading = false;
      this.snackBar.open('Failed to initialize Google authentication. Please try again later.', 'Close', { duration: 5000 });
    }
    
    // Set loading to false after a short delay if no response
    setTimeout(() => {
      if (this.loading) {
        this.loading = false;
      }
    }, 5000);
  }
  
  private handleGoogleCredentialResponse(response: any): void {
    // console.log('Google credential response:', response);
    
    // Extract the ID token from the credential response
    const idToken = response.credential;
    if (!idToken) {
      // console.error('No ID token found in Google response');
      this.loading = false;
      this.authService.showError('Google authentication failed. Please try again.');
      return;
    }
    
    // Send the ID token to your backend for verification
    this.authService.externalLogin('Google', idToken).subscribe({
      next: (response) => {
        // console.log('External login response:', response);
        if (response.success) {
          this.loading = false;
          this.router.navigate(['/']);
        } else {
          this.loading = false;
          // Error is handled by the auth service
        }
      },
      error: (error) => {
        // console.error('External login error:', error);
        this.loading = false;
        this.authService.showError('External login failed. Please try again.');
      }
    });
  }
  
  private initGitHubSignIn(): void {
    const clientId = 'Ov23li9gDYAc5D4gQYo5';
    const redirectUri = encodeURIComponent(window.location.origin + '/auth-callback');
    const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=user:email`;
    
    // Redirect to GitHub for authentication
    window.location.href = githubAuthUrl;
  }

  onForgotPassword(): void {
    this.router.navigate(['/forgot-password']);
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.loading = true;
      
      const loginData = {
        email: this.loginForm.value.email,
        password: this.loginForm.value.password
      };
      
      this.authService.login(loginData).subscribe({
        next: (response) => {
          this.loading = false;
          this.router.navigate(['/']);
        },
        error: (error) => {
          this.loading = false;
          this.authService.showError('Login failed. Please check your credentials.');
          // console.error('Login error:', error);
        }
      });
    }
  }
}