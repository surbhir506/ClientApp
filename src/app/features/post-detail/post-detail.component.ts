import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { LucideAngularModule, ArrowUp, ArrowDown, MessageSquare, Clock, Tag, CheckCircle, Award, Reply, Edit, Trash } from 'lucide-angular';

import { PostService } from '../../core/services/post.service';
import { AuthService } from '../../core/services/auth.service';
import { Post, Comment, CreateCommentRequest, UpdateCommentRequest } from '../../core/models/post.model';
import { CommentComponent } from '../../shared/components/comment/comment.component';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { EditDialogComponent, EditDialogData } from '../../shared/components/edit-dialog/edit-dialog.component';

@Component({
  selector: 'app-post-detail',
  standalone: true,
  imports: [
    CommonModule, 
    ReactiveFormsModule,
    MatProgressSpinnerModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatCardModule,
    LucideAngularModule,
    CommentComponent
  ],
  templateUrl: './post-detail.component.html',
  styleUrls: ['./post-detail.component.scss']
})
export class PostDetailComponent implements OnInit {
  readonly ArrowUp = ArrowUp;
  readonly ArrowDown = ArrowDown;
  readonly MessageSquare = MessageSquare;
  readonly Clock = Clock;
  readonly Tag = Tag;
  readonly CheckCircle = CheckCircle;
  readonly Award = Award;
  readonly Reply = Reply;
  readonly Edit = Edit;
  readonly Trash = Trash;

  post: Post | null = null;
  comments: Comment[] = [];
  loading = false;
  error: string | null = null;
  commentForm: FormGroup;
  submittingComment = false;
  isAuthenticated = false;
  isPostAuthor = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private postService: PostService,
    private authService: AuthService,
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {
    this.commentForm = this.fb.group({
      content: ['', [Validators.required, Validators.minLength(1)]]
    });
  }

  ngOnInit(): void {
    this.isAuthenticated = this.authService.isAuthenticated();
    
    const postId = Number(this.route.snapshot.paramMap.get('id'));
    if (postId) {
      this.loadPost(postId);
      this.loadComments(postId);
    }
  }

  onVotePost(isUpVote: boolean): void {
    if (!this.post || !this.isAuthenticated) return;

    this.postService.votePost(this.post.id, isUpVote).subscribe({
      next: () => {
        this.loadPost(this.post!.id);
        this.snackBar.open('Vote recorded!', 'Close', { duration: 2000 });
      },
      error: (error) => {
        console.error('Error voting on post:', error);
        this.snackBar.open('Failed to record vote', 'Close', { duration: 3000 });
      }
    });
  }

  onSubmitComment(): void {
    if (this.commentForm.invalid || !this.post || !this.isAuthenticated || this.submittingComment) {
      return;
    }

    this.submittingComment = true;
    const commentContent = this.commentForm.value.content;
    this.commentForm.reset();
    
    const commentData: CreateCommentRequest = {
      content: commentContent,
      postId: this.post.id
    };

    this.postService.createComment(commentData).subscribe({
      next: (newComment) => {
        this.comments.unshift(newComment);
        this.submittingComment = false;
        this.snackBar.open('Comment posted!', 'Close', { duration: 2000 });
        
        // Update post comment count
        if (this.post) {
          this.post.commentCount = this.comments.length;
        }
      },
      error: (error) => {
        console.error('Error posting comment:', error);
        
        if (error.status === 0 || error.status === 500) {
          setTimeout(() => {
            this.loadComments(this.post!.id);
            this.submittingComment = false;
          }, 1000);
        } else {
          this.snackBar.open('Failed to post comment', 'Close', { duration: 3000 });
        }
      }
    });
  }

  onCommentVote(event: { commentId: number, isUpVote: boolean }): void {
    if (!this.isAuthenticated) return;

    this.postService.voteComment(event.commentId, event.isUpVote).subscribe({
      next: () => {
        this.loadComments(this.post!.id);
      },
      error: (error) => {
        console.error('Error voting on comment:', error);
        this.snackBar.open('Failed to record vote', 'Close', { duration: 3000 });
      }
    });
  }

  onReplyAdded(event: { parentId: number, reply: Comment }): void {
    this.loadComments(this.post!.id);
  }

  onCommentEdited(event: { commentId: number, content: string }): void {
    // Find and update the comment in the local array
    const findAndUpdateComment = (comments: Comment[]): boolean => {
      for (let i = 0; i < comments.length; i++) {
        if (comments[i].id === event.commentId) {
          comments[i].content = event.content;
          return true;
        }
        
        // Check in replies recursively
        if (comments[i].replies && comments[i].replies.length > 0) {
          if (findAndUpdateComment(comments[i].replies)) {
            return true;
          }
        }
      }
      return false;
    };
    
    // Try to update locally first
    if (!findAndUpdateComment(this.comments)) {
      // If not found locally, reload all comments
      this.loadComments(this.post!.id);
    }
  }
  
  onCommentDeleted(commentId: number): void {
    // Reload comments after deletion
    this.loadComments(this.post!.id);
    
    // Update post comment count
    if (this.post) {
      this.post.commentCount = Math.max(0, this.post.commentCount - 1);
    }
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }

  onEditPost(): void {
    if (!this.post || !this.isPostAuthor) return;
    
    const dialogData: EditDialogData = {
      postId: this.post.id,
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
      if (result && this.post) {
        this.router.navigate(['/edit-post', this.post.id]);
      }
    });
  }

  onDeletePost(): void {
    if (!this.post || !this.isPostAuthor) return;
    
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
        this.postService.deletePost(this.post!.id).subscribe({
          next: () => {
            this.snackBar.open('Post deleted successfully', 'Close', { duration: 3000 });
            this.router.navigate(['/']);
          },
          error: (error) => {
            console.error('Error deleting post:', error);
            this.snackBar.open('Failed to delete post', 'Close', { duration: 3000 });
          }
        });
      }
    });
  }

  getTimeAgo(date: Date): string {
    // Create a date object for the current time in local timezone
    const now = new Date();
    console.log('Current time:', now.toString());
    console.log('Current time (ISO):', now.toISOString());
    console.log('Current time (Local):', now.toLocaleString());
    
    // For the post date, we need to handle it differently depending on whether it's a string or Date object
    let postDate;
    if (typeof date === 'string') {
      // If it's a string (from API), parse it directly
      postDate = new Date(date);
      console.log('Post date (from string):', date);
    } else {
      // If it's already a Date object, clone it
      postDate = new Date(date);
      console.log('Post date (from Date object):', date.toString());
    }
    
    console.log('Parsed post date:', postDate.toString());
    console.log('Parsed post date (ISO):', postDate.toISOString());
    console.log('Parsed post date (Local):', postDate.toLocaleString());
    
    // Get the timezone offset in milliseconds
    const timezoneOffset = now.getTimezoneOffset() * 60 * 1000;
    
    // Calculate the time difference in milliseconds, adjusting for timezone if needed
    // For posts created in the current session, we need to account for timezone differences
    // between the server (UTC) and client (local)
    const diffMs = now.getTime() - postDate.getTime();
    const diffInMinutes = Math.floor(diffMs / (1000 * 60));
    
    console.log('Time difference (ms):', diffMs);
    console.log('Time difference (minutes):', diffInMinutes);
    console.log('Timezone offset (minutes):', now.getTimezoneOffset());
    
    // For very recent posts (within the last few minutes), check if timezone might be causing issues
    if (diffInMinutes >= 300 && diffInMinutes <= 360) { // ~5-6 hours, typical timezone difference
      // This might be a timezone issue for a just-created post
      console.log('Possible timezone issue detected');
      // If the post was just created, return 'just now'
      if (postDate.toISOString().startsWith(now.toISOString().substring(0, 10))) {
        // If the post was created today (same day), check if it's within the last minute
        const serverNow = new Date(now.getTime() + timezoneOffset);
        if (Math.abs(serverNow.getTime() - postDate.getTime()) < 60000) {
          console.log('Adjusting for timezone - showing as just now');
          return 'just now';
        }
      }
    }
    
    if (diffInMinutes < 1) return 'just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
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

  getScoreClass(score: number): string {
    if (score > 0) return 'text-orange-500';
    if (score < 0) return 'text-blue-500';
    return 'text-gray-500';
  }

  getUpvotePercentage(post: Post): number {
    const total = post.upVotes + post.downVotes;
    return total > 0 ? Math.round((post.upVotes / total) * 100) : 0;
  }

  onMarkAsSolution(commentId: number): void {
    if (!this.post || !this.isAuthenticated || !this.isPostAuthor) return;

    this.postService.markCommentAsAccepted(this.post.id, commentId).subscribe({
      next: () => {
        this.loadPost(this.post!.id);
        this.loadComments(this.post!.id);
        this.snackBar.open('Comment marked as solution!', 'Close', { duration: 2000 });
      },
      error: (error) => {
        console.error('Error marking comment as solution:', error);
        this.snackBar.open('Failed to mark comment as solution', 'Close', { duration: 3000 });
      }
    });
  }

  private loadPost(id: number): void {
    this.loading = true;
    this.postService.getPost(id).subscribe({
      next: (post) => {
        this.post = post;
        this.loading = false;
        if (this.isAuthenticated && this.authService.getCurrentUser()) {
          this.isPostAuthor = this.authService.getCurrentUser()!.id === post.author.id;
        }
      },
      error: (error) => {
        this.error = 'Failed to load post.';
        this.loading = false;
        console.error('Error loading post:', error);
      }
    });
  }

  private loadComments(postId: number): void {
    this.postService.getComments(postId).subscribe({
      next: (comments) => {
        const currentUserId = this.isAuthenticated ? this.authService.getCurrentUser()?.id : null;
        
        const uniqueComments = this.removeDuplicateComments(comments);
        
        // Sort comments according to the priority order:
        // 1. Accepted Answer Comment
        // 2. Logged in user's comments (in recent order; recent comment above)
        // 3. Other user's comments (in recent order and whose upvotes are more and downvotes are less;)
        uniqueComments.sort((a, b) => {
          // Priority 1: Accepted Answer Comment
          if (a.isAccepted && !b.isAccepted) return -1;
          if (!a.isAccepted && b.isAccepted) return 1;
          
          // Priority 2: Logged in user's comments
          if (currentUserId) {
            if (a.author.id === currentUserId && b.author.id !== currentUserId) return -1;
            if (a.author.id !== currentUserId && b.author.id === currentUserId) return 1;
            
            // If both comments are from the current user, sort by recency
            if (a.author.id === currentUserId && b.author.id === currentUserId) {
              return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            }
          }
          
          // Priority 3: Other user's comments sorted by votes and recency
          // Calculate vote score (upvotes - downvotes)
          const aScore = a.upVotes - a.downVotes;
          const bScore = b.upVotes - b.downVotes;
          
          // If vote scores are different, sort by score
          if (aScore !== bScore) {
            return bScore - aScore; // Higher score first
          }
          
          // If vote scores are the same, sort by recency
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });
        
        this.comments = uniqueComments;
      },
      error: (error) => {
        console.error('Error loading comments:', error);
      }
    });
  }
  
  private removeDuplicateComments(comments: Comment[]): Comment[] {
    const uniqueComments: Comment[] = [];
    const seen = new Set<string>();
    
    for (const comment of comments) {
      const key = `${comment.author.id}-${comment.content}`;
      
      if (!seen.has(key)) {
        seen.add(key);
        uniqueComments.push(comment);
      } else {
        const existingComment = uniqueComments.find(c => 
          c.author.id === comment.author.id && c.content === comment.content);
          
        if (existingComment) {
          if (comment.id < existingComment.id) {
            const index = uniqueComments.indexOf(existingComment);
            uniqueComments[index] = comment;
          }
        }
      }
    }
    
    return uniqueComments;
  }

  getRawDateInfo(date: Date): string {
    if (typeof date === 'string') {
      const parsedDate = new Date(date);
      return `Raw: ${date}, Parsed: ${parsedDate.toString()}`;
    } else if (date instanceof Date) {
      return `Date object: ${date.toString()}, ISO: ${date.toISOString()}`;
    }
    return 'Invalid date';
  }

  onPostClick(post: Post): void {
    // Nothing
  }
}