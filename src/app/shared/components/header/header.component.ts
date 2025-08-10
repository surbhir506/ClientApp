import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatInputModule } from '@angular/material/input';
import { LucideAngularModule, MessageSquare, Plus, Bell, Moon, Sun, User as UserIcon, Search } from 'lucide-angular';
import { AuthService } from '../../../core/services/auth.service';
import { ThemeService } from '../../../core/services/theme.service';
import { PostService } from '../../../core/services/post.service';
import { NotificationService } from '../../../core/services/notification.service';
import { User } from '../../../core/models/user.model';
import { Observable, of, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { NotificationDropdownComponent } from '../notification-dropdown/notification-dropdown.component';
import { NotificationToastComponent } from '../notification-toast/notification-toast.component';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatMenuModule,
    MatDividerModule,
    MatAutocompleteModule,
    MatInputModule,
    LucideAngularModule,
    NotificationDropdownComponent,
    NotificationToastComponent
  ]
})
export class HeaderComponent implements OnInit {
  MessageSquare = MessageSquare;
  Plus = Plus;
  Bell = Bell;
  Moon = Moon;
  Sun = Sun;
  UserIcon = UserIcon;
  Search = Search;
  
  currentUser: User | null = null;
  searchQuery = '';
  isDarkTheme = false;
  showUserMenu = false;
  
  searchSuggestions$: Observable<string[]> = of([]);
  private searchTerms = new Subject<string>();

  constructor(
    private authService: AuthService,
    private themeService: ThemeService,
    private postService: PostService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
    
    this.themeService.darkTheme$.subscribe(isDark => {
      this.isDarkTheme = isDark;
    });
    
    this.searchSuggestions$ = this.searchTerms.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(term => this.postService.getSearchSuggestions(term))
    );
  }

  onSearch(): void {
    if (this.searchQuery.trim()) {
      this.router.navigate(['/'], { queryParams: { search: this.searchQuery } });
    }
  }
  
  onSearchInput(term: string): void {
    this.searchTerms.next(term);
  }
  
  onSuggestionSelected(suggestion: string): void {
    this.searchQuery = suggestion;
    this.onSearch();
  }

  onCreatePost(): void {
    console.log('Create post clicked - navigating to create-post route');
    this.router.navigate(['/create-post']);
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
  }
}