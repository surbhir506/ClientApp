import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ThemeService } from './core/services/theme.service';
import { AuthInterceptorService } from './core/interceptors/auth.interceptor';

import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDividerModule } from '@angular/material/divider';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialogModule } from '@angular/material/dialog';

import { LucideAngularModule, MessageSquare, Search, Plus, Bell, Moon, Sun, User, Home, TrendingUp, Clock, Award, Hash, Filter, Calendar, ArrowUp, ArrowDown, Tag, CheckCircle, Reply } from 'lucide-angular';

import { AppComponent } from './app.component';
import { routes } from './app.routes';

import { HeaderComponent } from './shared/components/header/header.component';
import { SidebarComponent } from './shared/components/sidebar/sidebar.component';
import { CommentComponent } from './shared/components/comment/comment.component';
import { HomeComponent } from './features/home/home.component';
import { PostDetailComponent } from './features/post-detail/post-detail.component';
import { FilterBarComponent } from './features/home/components/filter-bar/filter-bar.component';
import { PostListComponent } from './features/home/components/post-list/post-list.component';
import { CreatePostComponent } from './features/create-post/create-post.component';
import { ProfileComponent } from './features/profile/profile.component';

// Import AuthModule
import { AuthModule } from './features/auth/auth.module';

import { CommonModule } from '@angular/common';
// import { AppRoutingModule } from './app-routing.module';

// Import NotificationToastComponent
import { NotificationToastComponent } from './shared/components/notification-toast/notification-toast.component';

@NgModule({
  declarations: [
    AppComponent
  ],
  imports: [
    BrowserModule,
    routes,
    BrowserAnimationsModule,
    HttpClientModule,
    ReactiveFormsModule,
    CommonModule,
    // AppRoutingModule,
    FormsModule,
    RouterModule.forRoot(routes),
    
    // AngularMaterial
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatCardModule,
    MatSelectModule,
    MatMenuModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatDialogModule,
    MatDividerModule,
    
    // LucideIcons
    LucideAngularModule,

    // AuthModule
    AuthModule,

    // StandaloneComponents
    HeaderComponent,
    CommentComponent,
    PostDetailComponent,
    FilterBarComponent,
    PostListComponent,
    CreatePostComponent,
    HomeComponent,
    ProfileComponent,
    NotificationToastComponent,
    SidebarComponent
  ],
  providers: [
    ThemeService,
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptorService, multi: true }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
