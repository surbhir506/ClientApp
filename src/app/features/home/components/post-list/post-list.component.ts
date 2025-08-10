import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { LucideAngularModule, ArrowUp, ArrowDown, MessageSquare, Clock, Tag, Edit, Trash, Award, CheckCircle } from 'lucide-angular';

import { Post } from '../../../../core/models/post.model';
import { PostService } from '../../../../core/services/post.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { EditDialogComponent, EditDialogData } from '../../../../shared/components/edit-dialog/edit-dialog.component';

@Component({
  selector: 'app-post-list',
  templateUrl: './post-list.component.html',
  styleUrls: ['./post-list.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    MatCardModule,
    MatButtonModule
  ]
})
export class PostListComponent {
  @Input() posts: Post[] = [];
  @Output() voteChanged = new EventEmitter<{ postId: number, isUpVote: boolean }>();
  @Output() postClicked = new EventEmitter<Post>();

  isAuthenticated = false;

  arrowUp = ArrowUp;
  arrowDown = ArrowDown;
  clock = Clock;
  messageSquare = MessageSquare;
  award = Award;
  tag = Tag;
  checkCircle = CheckCircle;
  edit = Edit;
  trash = Trash;

  constructor(
    private authService: AuthService,
    private postService: PostService,
    private router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {
    this.isAuthenticated = this.authService.isAuthenticated();
  }

  onVote(postId: number, isUpVote: boolean, event: Event): void {
    event.stopPropagation(); // Prevent post click when voting
    event.preventDefault();
    if (!this.isAuthenticated) return;
    this.voteChanged.emit({ postId, isUpVote });
  }

  onPostClick(post: Post): void {
    this.postClicked.emit(post);
  }

  getTimeAgo(date: Date): string {
    const now = new Date();
    
    // For the post date, we need to handle it differently depending on whether it's a string or Date object
    let postDate;
    if (typeof date === 'string') {
      // If it's a string (from API), parse it directly
      postDate = new Date(date);
    } else {
      // If it's already a Date object, clone it
      postDate = new Date(date);
    }
    
    const timezoneOffset = now.getTimezoneOffset() * 60 * 1000;
    
    // Calculate the time difference in milliseconds
    const diffMs = now.getTime() - postDate.getTime();
    const diffInMinutes = Math.floor(diffMs / (1000 * 60));
    
    if (diffInMinutes >= 300 && diffInMinutes <= 360) {
      if (postDate.toISOString().startsWith(now.toISOString().substring(0, 10))) {
        const serverNow = new Date(now.getTime() + timezoneOffset);
        if (Math.abs(serverNow.getTime() - postDate.getTime()) < 60000) {
          return 'just now';
        }
      }
    }
    
    if (diffInMinutes < 1) return 'just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  }

  getExcerpt(content: string): string {
    return content.length > 200 ? content.substring(0, 200) + '...' : content;
  }

  getScoreClass(score: number): string {
    if (score > 0) return 'text-orange-500';
    if (score < 0) return 'text-blue-500';
    return 'text-gray-500';
  }

  getCategoryColor(colorClass: string): string {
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
    
    const categoryId = parseInt(colorClass, 10);
    if (!isNaN(categoryId)) {
      return colors[categoryId % colors.length];
    }
    
    const colorMap: { [key: string]: string } = {
      'bg-blue-500': '#3f51b5',
      'bg-green-500': '#4caf50',
      'bg-purple-500': '#9c27b0',
      'bg-orange-500': '#ff9800',
      'bg-pink-500': '#e91e63',
      'bg-yellow-500': '#ffeb3b'
    };
    return colorMap[colorClass] || '#666';
  }

  getUpvotePercentage(post: Post): number {
    const total = post.upVotes + post.downVotes;
    return total > 0 ? Math.round((post.upVotes / total) * 100) : 0;
  }

  isCurrentUserAuthor(post: Post): boolean {
    if (!this.isAuthenticated) return false;
    return this.authService.getCurrentUser()?.id === post.author.id;
  }

  onEditPost(post: Post, event: Event): void {
    event.stopPropagation(); // Prevent post click event 
    
    const dialogData: EditDialogData = {
      postId: post.id,
      title: 'Edit Post',
      message: 'Do you want to edit this post?',
      confirmButtonText: 'Edit',
      cancelButtonText: 'Cancel'
    };

    const dialogRef = this.dialog.open(EditDialogComponent, {
      width: '400px',
      data: dialogData
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.router.navigate(['/edit-post', post.id]);
      }
    });
  }

  onDeletePost(post: Post, event: Event): void {
    event.stopPropagation(); // Prevent post click event
    
    const dialogData: ConfirmDialogData = {
      title: 'Delete Post',
      message: 'Are you sure you want to delete this post? This action cannot be undone.',
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel'
    };

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: dialogData
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.postService.deletePost(post.id).subscribe({
          next: () => {
            this.snackBar.open('Post deleted successfully', 'Close', { duration: 3000 });
            this.posts = this.posts.filter(p => p.id !== post.id);
          },
          error: (error) => {
            console.error('Error deleting post:', error);
            this.snackBar.open('Failed to delete post', 'Close', { duration: 3000 });
          }
        });
      }
    });
  }
}