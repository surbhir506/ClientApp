import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { PostDetailComponent } from './features/post-detail/post-detail.component';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { ForgotPasswordComponent } from './features/auth/forgot-password/forgot-password.component';
import { ForgotUsernameComponent } from './features/auth/forgot-username/forgot-username.component';
import { ResetPasswordComponent } from './features/auth/reset-password/reset-password.component';
import { CreatePostComponent } from './features/create-post/create-post.component';
import { EditPostComponent } from './features/edit-post/edit-post.component';
import { ProfileComponent } from './features/profile/profile.component';
import { AuthCallbackComponent } from './features/auth/auth-callback/auth-callback.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'post/:id', component: PostDetailComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'forgot-username', component: ForgotUsernameComponent },
  { path: 'reset-password', component: ResetPasswordComponent },
  { path: 'create-post', component: CreatePostComponent },
  { path: 'edit-post/:id', component: EditPostComponent },
  { path: 'profile', component: ProfileComponent },
  { path: 'auth-callback', component: AuthCallbackComponent },
  { path: '**', redirectTo: '' }
];