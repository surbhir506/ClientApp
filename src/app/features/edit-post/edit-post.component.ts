import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';

import { PostService } from '../../core/services/post.service';
import { AuthService } from '../../core/services/auth.service';
import { Category, Post } from '../../core/models/post.model';

@Component({
  selector: 'app-edit-post',
  templateUrl: './edit-post.component.html',
  styleUrls: ['./edit-post.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule
  ]
})
export class EditPostComponent implements OnInit {
  title: string = '';
  content: string = '';
  selectedCategoryId: string = '';
  tagsInput: string = '';
  categories: Category[] = [];
  isLoading: boolean = false;
  isQuestion: boolean = true;
  postId: number = 0;
  post: Post | null = null;
  isAuthor: boolean = false;

  constructor(
    private postService: PostService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }

    this.postId = Number(this.route.snapshot.paramMap.get('id'));
    if (!this.postId) {
      this.snackBar.open('Invalid post ID', 'Close', { duration: 3000 });
      this.router.navigate(['/']);
      return;
    }

    this.postService.getCategories().subscribe(categories => {
      this.categories = categories;
    });

    this.loadPost();
  }

  private loadPost(): void {
    this.isLoading = true;
    this.postService.getPost(this.postId).subscribe({
      next: (post) => {
        this.post = post;
        this.title = post.title;
        this.content = post.content;
        this.selectedCategoryId = post.category.id.toString();
        this.isQuestion = post.isQuestion;
        
        this.tagsInput = post.tags.map(tag => tag.replace('#', '')).join(', ');
        
        const currentUser = this.authService.getCurrentUser();
        if (currentUser && currentUser.id === post.author.id) {
          this.isAuthor = true;
        } else {
          this.snackBar.open('You can only edit your own posts', 'Close', { duration: 3000 });
          this.router.navigate(['/']);
        }
        
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading post:', error);
        this.snackBar.open('Failed to load post', 'Close', { duration: 3000 });
        this.router.navigate(['/']);
        this.isLoading = false;
      }
    });
  }

  get previewTags(): string[] {
    return this.tagsInput
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0)
      .map(tag => tag.startsWith('#') ? tag : `#${tag}`)
      .slice(0, 5);// Limit to 5 tags
  }

  onSubmit(): void {
    if (this.title && this.content && this.selectedCategoryId) {
      this.isLoading = true;

      // Process tags to remove the '#' prefix before sending to the server
      const processedTags = this.previewTags.map(tag => tag.startsWith('#') ? tag.substring(1) : tag);

      const request = {
        title: this.title.trim(),
        content: this.content.trim(),
        categoryId: parseInt(this.selectedCategoryId),
        tags: processedTags,
        isQuestion: this.isQuestion
      };

      this.postService.updatePost(this.postId, request)
        .subscribe({
          next: (updatedPost) => {
            this.isLoading = false;
            this.snackBar.open('Post updated successfully', 'Close', { duration: 3000 });
            this.router.navigate(['/post', this.postId]);
          },
          error: (err) => {
            this.isLoading = false;
            console.error('Update post error', err);
            this.snackBar.open('Failed to update post', 'Close', { duration: 3000 });
          }
        });
    }
  }

  onCancel(): void {
    this.router.navigate(['/post', this.postId]);
  }
}