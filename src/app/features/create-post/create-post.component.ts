import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PostService } from '../../core/services/post.service';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { Category } from '../../core/models/post.model';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-create-post',
  templateUrl: './create-post.component.html',
  styleUrls: ['./create-post.component.scss'],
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
export class CreatePostComponent implements OnInit {
  title: string = '';
  content: string = '';
  selectedCategoryId: string = '';
  tagsInput: string = '';
  categories: Category[] = [];
  isLoading: boolean = false;
  isQuestion: boolean = true;

  constructor(
    private postService: PostService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Check if user is logged in
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }

    this.postService.getCategories().subscribe(categories => {
      this.categories = categories;
    });
  }

  get previewTags(): string[] {
    return this.tagsInput
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0)
      .map(tag => tag.startsWith('#') ? tag : `#${tag}`)
      .slice(0, 5);
      // Limit to 5 tags
  }

  onSubmit(): void {
    if (this.title && this.content && this.selectedCategoryId) {
      this.isLoading = true;

      // Process tags to remove the '#' prefix before sending to the server
      // or add it if it doesn't exist
      const processedTags = this.previewTags.map(tag => tag.startsWith('#') ? tag.substring(1) : tag);

      const request = {
        title: this.title.trim(),
        content: this.content.trim(),
        categoryId: parseInt(this.selectedCategoryId),
        tags: processedTags,
        isQuestion: this.isQuestion
      };

      this.postService.createPost(request)
        .subscribe({
          next: () => {
            this.isLoading = false;
            this.router.navigate(['/']);
          },
          error: (err) => {
            this.isLoading = false;
            console.error('Create post error', err);
          }
        });
    }
  }

  onCancel(): void {
    this.router.navigate(['/']);
  }
}
