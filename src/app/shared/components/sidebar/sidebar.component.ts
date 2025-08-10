import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { LucideAngularModule, Home, TrendingUp, Clock, Award } from 'lucide-angular';
import { PostService } from '../../../core/services/post.service';
import { Category } from '../../../core/models/post.model';
import { retry, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent implements OnInit {
  @Output() categoryChanged = new EventEmitter<number | null>();
  @Output() tagSelected = new EventEmitter<string>();
  
  readonly Home = Home;
  readonly TrendingUp = TrendingUp;
  readonly Clock = Clock;
  readonly Award = Award;
  
  categories: Category[] = [];
  selectedCategoryId: number | null = null;
  popularTags: string[] = [];
  loading = true;
  error = false;
  currentSortBy: string | null = null;
  isHomeActive = false;

  constructor(
    private postService: PostService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    this.loadPopularTags();
    
    this.route.queryParams.subscribe(params => {
      this.currentSortBy = params['sortBy'] || null;
      
      if (this.currentSortBy && this.selectedCategoryId !== null) {
        this.selectedCategoryId = null;
      }
      
      const categoryParam = params['category'] ? Number(params['category']) : null;
      if (categoryParam !== null) {
        this.selectedCategoryId = categoryParam;
        this.currentSortBy = null;
      }
    });
    
    this.router.events.subscribe(() => {
      this.isHomeActive = this.router.url === '/' || this.router.url === '';
      if (this.isHomeActive) {
        this.selectedCategoryId = null;
      }
    });
  }

  selectCategory(categoryId: number | null): void {
    this.currentSortBy = null;
    this.isHomeActive = false;
    
    this.selectedCategoryId = categoryId;
    this.categoryChanged.emit(categoryId);
  }

  selectNavigation(sortBy: string | null = null): void {
    if (this.selectedCategoryId !== null) {
      this.selectedCategoryId = null;
      this.categoryChanged.emit(null);
    }
    
    this.currentSortBy = sortBy;
  }

  selectTag(tag: string): void {
    this.tagSelected.emit(tag);
  }
  
  isLinkActive(sortBy: string | null): boolean {
    return this.currentSortBy === sortBy;
  }

  private loadCategories(): void {
    this.loading = true;
    this.error = false;
    
    this.postService.getCategories()
      .pipe(
        retry(3),
        catchError(err => {
          console.error('Error loading categories:', err);
          this.error = true;
          this.loading = false;
          return of([]);
        })
      )
      .subscribe({
        next: (categories) => {
          this.categories = categories;
          this.loading = false;
        }
      });
  }

  private loadPopularTags(): void {
    this.popularTags = ['angular', 'javascript', 'typescript', 'react', 'vue', 'node', 'express', 'mongodb'];
  }
  
  getCategoryColor(category: Category): string {
    const colors = [
      '#4285F4', // Blue
      '#EA4335', // Red
      '#34A853', // Green
      '#FBBC05', // Yellow
      '#9C27B0', // Purple
      '#00ACC1', // Cyan
      '#FF5722', // Deep Orange
      '#3F51B5'  // Indigo
    ];
    
    return colors[category.id % colors.length];
  }
}