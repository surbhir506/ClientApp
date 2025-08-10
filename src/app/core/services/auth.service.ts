import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { AuthResponse, LoginRequest, RegisterRequest, User, UpdateProfileRequest, UpdatePasswordRequest, ProfileUpdateResponse, ExternalLoginRequest, ExternalLoginResponse } from '../models/user.model';
import { environment } from '../../../environments/environment';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiUrl = `${environment.apiUrl}/Auth`;
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private snackBar: MatSnackBar
  ) {
    this.loadUserFromStorage();
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, request)
      .pipe(
        tap(response => {
          this.setCurrentUser(response);
          this.showSuccess('Login successful');
        })
      );
  }

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, request)
      .pipe(
        tap(response => {
          this.setCurrentUser(response);
          this.showSuccess('Registration successful');
        })
      );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUserSubject.next(null);
    this.showSuccess('Logout successful');
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    return !!this.getCurrentUser();
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }
  
  updateProfile(request: UpdateProfileRequest): Observable<ProfileUpdateResponse> {
    return this.http.put<ProfileUpdateResponse>(`${this.apiUrl}/profile`, request)
      .pipe(
        tap(response => {
          if (response.success && response.user) {
            const currentUser = this.getCurrentUser();
            if (currentUser) {
              const updatedUser = { ...currentUser, ...response.user };
              localStorage.setItem('user', JSON.stringify(updatedUser));
              this.currentUserSubject.next(updatedUser);
              this.showSuccess('Profile updated successfully');
            }
          } else if (!response.success) {
            this.showError(response.message || 'Profile update failed');
          }
        })
      );
  }
  
  updatePassword(request: UpdatePasswordRequest): Observable<ProfileUpdateResponse> {
    return this.http.put<ProfileUpdateResponse>(`${this.apiUrl}/password`, request)
      .pipe(
        tap(response => {
          if (response.success) {
            this.showSuccess('Password updated successfully');
          } else {
            this.showError(response.message || 'Password update failed');
          }
        })
      );
  }
  
  requestPasswordReset(email: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/reset-password-request`, { email })
      .pipe(
        tap(response => {
          if (response.success) {
            this.showSuccess('Password reset email sent');
          } else {
            this.showError(response.message || 'Failed to send password reset email');
          }
        })
      );
  }
  
  resetPassword(token: string, newPassword: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/reset-password`, { token, newPassword })
      .pipe(
        tap(response => {
          if (response.success) {
            this.showSuccess('Password reset successful');
          } else {
            this.showError(response.message || 'Password reset failed');
          }
        })
      );
  }
  
  recoverUsername(email: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/recover-username`, { email })
      .pipe(
        tap(response => {
          if (response.success) {
            this.showSuccess('Username recovery email sent');
          } else {
            this.showError(response.message || 'Username recovery failed');
          }
        })
      );
  }
  
  externalLogin(provider: string, idToken: string): Observable<ExternalLoginResponse> {
    const request: ExternalLoginRequest = { provider, idToken };
    return this.http.post<ExternalLoginResponse>(`${this.apiUrl}/external-login`, request)
      .pipe(
        tap(response => {
          if (response.success && response.authResponse) {
            this.setCurrentUser(response.authResponse);
            this.showSuccess(`${provider} login successful`);
          } else if (!response.success) {
            this.showError(response.message || `${provider} login failed`);
          }
        })
      );
  }

  private setCurrentUser(authResponse: AuthResponse): void {
    localStorage.setItem('token', authResponse.token);
    localStorage.setItem('user', JSON.stringify(authResponse.user));
    this.currentUserSubject.next(authResponse.user);
  }

  private loadUserFromStorage(): void {
    const userJson = localStorage.getItem('user');
    if (userJson) {
      const user = JSON.parse(userJson);
      this.currentUserSubject.next(user);
    }
  }

  showSuccess(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['success-snackbar']
    });
  }

  showError(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 5000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['error-snackbar']
    });
  }
}