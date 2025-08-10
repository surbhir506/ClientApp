import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PostService } from '../../core/services/post.service';
import { Post, Category } from '../../core/models/post.model';
import { CommonModule } from '@angular/common';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PostListComponent } from './components/post-list/post-list.component';
import { FilterBarComponent } from './components/filter-bar/filter-bar.component';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    MatProgressSpinnerModule,
    PostListComponent,
    FilterBarComponent,
    SidebarComponent
  ]
})
export class HomeComponent implements OnInit {
  posts: Post[] = [];
  loading = false;
  error: string | null = null;
  searchQuery = '';
  selectedCategory: number | null = null;
  selectedCategoryName = '';
  selectedTag: string | null = null;
  sortBy = 'hot';
  timeRange = 'all';
  categories: Category[] = [];

  constructor(
    private postService: PostService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    
    this.route.queryParams.subscribe(params => {
      this.searchQuery = params['search'] || '';
      this.selectedCategory = params['category'] ? Number(params['category']) : null;
      this.selectedTag = params['tag'] || null;
      
      this.loadPosts();
    });
  }

  onSortChanged(sortBy: string): void {
    this.sortBy = sortBy;
    this.loadPosts();
  }

  onTimeRangeChanged(timeRange: string): void {
    this.timeRange = timeRange;
    this.loadPosts();
  }

  onCategoryChanged(categoryId: number | null): void {
    this.selectedCategory = categoryId;
    if (categoryId) {
      const category = this.categories.find(c => c.id === categoryId);
      this.selectedCategoryName = category ? category.name : '';
    } else {
      this.selectedCategoryName = '';
    }
    this.updateQueryParams();
  }

  onTagSelected(tag: string): void {
    this.selectedTag = tag;
    this.updateQueryParams();
  }

  onVoteChanged(event: { postId: number, isUpVote: boolean }): void {
    this.postService.votePost(event.postId, event.isUpVote).subscribe({
      next: () => {
        const post = this.posts.find(p => p.id === event.postId);
        if (post) {
          if ((event.isUpVote && post.userVote === 'up') || (!event.isUpVote && post.userVote === 'down')) {
            if (event.isUpVote) {
              post.upVotes--;
            } else {
              post.downVotes--;
            }
            post.userVote = undefined;
          } 
          else if ((event.isUpVote && post.userVote === 'down') || (!event.isUpVote && post.userVote === 'up')) {
            if (event.isUpVote) {
              post.upVotes++;
              post.downVotes--;
              post.userVote = 'up';
            } else {
              post.downVotes++;
              post.upVotes--;
              post.userVote = 'down';
            }
          } 
          else {
            if (event.isUpVote) {
              post.upVotes++;
              post.userVote = 'up';
            } else {
              post.downVotes++;
              post.userVote = 'down';
            }
          }
        }
      },
      error: (error) => {
        console.error('Error voting on post:', error);
      }
    });
  }

  onPostClicked(post: Post): void {
    this.router.navigate(['/post', post.id]);
  }

  private updateQueryParams(): void {
    const queryParams: any = {};
    if (this.selectedCategory) queryParams.category = this.selectedCategory;
    if (this.selectedTag) queryParams.tag = this.selectedTag;
    if (this.searchQuery) queryParams.search = this.searchQuery;
    
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'merge'
    });
    
    this.loadPosts();
  }

  private loadCategories(): void {
    this.postService.getCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
        if (this.selectedCategory) {
          const category = this.categories.find(c => c.id === this.selectedCategory);
          this.selectedCategoryName = category ? category.name : '';
        }
      },
      error: (error) => {
        console.error('Error loading categories:', error);
      }
    });
  }

  private loadPosts(): void {
    this.loading = true;
    this.error = null;

    const categoryId = this.selectedCategory ? this.selectedCategory.toString() : undefined;
    const tagFilter = this.selectedTag ? this.selectedTag : undefined;
    
    this.postService.getPosts(categoryId, this.searchQuery || undefined, this.sortBy)
      .subscribe({
        next: (posts) => {
          if (tagFilter) {
            this.posts = posts.filter(post => post.tags.includes(tagFilter));
          } else {
            this.posts = posts;
          }
          this.loading = false;
        },
        error: (error) => {
          this.error = 'Failed to load posts. Please try again.';
          this.loading = false;
          console.error('Error loading posts:', error);
        }
      });
  }
}