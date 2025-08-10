import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { LucideAngularModule, ArrowUp, ArrowDown, Reply, Clock, CheckCircle, Edit, Trash } from 'lucide-angular';

import { Comment } from '../../../core/models/post.model';
import { PostService } from '../../../core/services/post.service';
import { AuthService } from '../../../core/services/auth.service';
import { EditDialogComponent } from '../edit-dialog/edit-dialog.component';

@Component({
  selector: 'app-comment',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatDialogModule,
    LucideAngularModule
  ],
  template: `
    <div class="comment" [class.is-reply]="isReply" [class.is-accepted]="comment.isAccepted">
      <div class="flex">
        <!-- Vote Section -->
        <div class="comment-vote-buttons">
          <button 
            class="vote-btn"
            [class.upvoted]="comment.userVote === 'up'"
            (click)="onVote(true)"
            [disabled]="!isAuthenticated"
          >
            <lucide-icon [img]="ArrowUp" size="16"></lucide-icon>
          </button>
          
          <span class="vote-score" [class]="getScoreClass(comment.upVotes - comment.downVotes)">
            {{ comment.upVotes - comment.downVotes }}
          </span>
          
          <button 
            class="vote-btn"
            [class.downvoted]="comment.userVote === 'down'"
            (click)="onVote(false)"
            [disabled]="!isAuthenticated"
          >
            <lucide-icon [img]="ArrowDown" size="16"></lucide-icon>
          </button>
        </div>

        <!-- Comment Content -->
        <div class="comment-content">
          <div class="comment-meta">
            <span class="author">u/{{ comment.author.username }}</span>
            <span>•</span>
            <span class="flex align-center gap-1">
              <lucide-icon [img]="Clock" size="12"></lucide-icon>
              {{ getTimeAgo(comment.createdAt) }}
            </span>
            <span *ngIf="comment.isAccepted" class="solution-badge">
              <lucide-icon [img]="CheckCircle" size="12"></lucide-icon>
              Accepted Answer
            </span>
          </div>

          <div class="comment-text" [innerHTML]="comment.content"></div>

          <div class="comment-actions">
            <button 
              class="action-btn"
              (click)="toggleReply()"
              *ngIf="isAuthenticated"
            >
              <lucide-icon [img]="Reply" size="14"></lucide-icon>
              Reply
            </button>
            <button 
              class="action-btn accept-btn"
              *ngIf="isAuthenticated && isPostAuthor && !comment.isAccepted && !isReply"
              (click)="acceptAnswer()"
            >
              <lucide-icon [img]="CheckCircle" size="14"></lucide-icon>
              Mark as Solution
            </button>
            <button 
              class="action-btn edit-btn"
              *ngIf="isAuthenticated && isCommentAuthor"
              (click)="toggleEdit()"
            >
              <lucide-icon [img]="Edit" size="14"></lucide-icon>
              Edit
            </button>
            <button 
              class="action-btn delete-btn"
              *ngIf="isAuthenticated && isCommentAuthor"
              (click)="confirmDelete()"
            >
              <lucide-icon [img]="Trash" size="14"></lucide-icon>
              Delete
            </button>
          </div>

          <!-- Edit Form -->
          <div *ngIf="showEditForm" class="edit-form mt-3">
            <form [formGroup]="editForm" (ngSubmit)="onSubmitEdit()">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Edit your comment</mat-label>
                <textarea 
                  matInput 
                  formControlName="content" 
                  rows="3"
                  placeholder="Edit your comment..."
                ></textarea>
                <mat-error *ngIf="editForm.get('content')?.hasError('required')">
                  Comment is required
                </mat-error>
              </mat-form-field>
              
              <div class="flex justify-end gap-2">
                <button 
                  mat-button 
                  type="button"
                  (click)="cancelEdit()"
                >
                  Cancel
                </button>
                <button 
                  mat-raised-button 
                  color="primary" 
                  type="submit"
                  [disabled]="editForm.invalid || submittingEdit"
                >
                  {{ submittingEdit ? 'Updating...' : 'Update' }}
                </button>
              </div>
            </form>
          </div>

          <!-- Reply Form -->
          <div *ngIf="showReplyForm" class="reply-form mt-3">
            <form [formGroup]="replyForm" (ngSubmit)="onSubmitReply()">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Your reply</mat-label>
                <textarea 
                  matInput 
                  formControlName="content" 
                  rows="3"
                  placeholder="Write a reply..."
                ></textarea>
                <mat-error *ngIf="replyForm.get('content')?.hasError('required')">
                  Reply is required
                </mat-error>
              </mat-form-field>
              
              <div class="flex justify-end gap-2">
                <button 
                  mat-button 
                  type="button"
                  (click)="cancelReply()"
                >
                  Cancel
                </button>
                <button 
                  mat-raised-button 
                  color="primary" 
                  type="submit"
                  [disabled]="replyForm.invalid || submittingReply"
                >
                  {{ submittingReply ? 'Posting...' : 'Reply' }}
                </button>
              </div>
            </form>
          </div>

          <!-- Replies -->
          <div *ngIf="comment.replies.length > 0" class="replies">
            <div *ngFor="let reply of comment.replies" class="reply">
              <app-comment 
                [comment]="reply" 
                [postId]="postId"
                [isReply]="true"
                (voteChanged)="onReplyVote($event)"
                (replyAdded)="onNestedReply($event)"
              ></app-comment>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .comment {
      padding: 20px;
      border-radius: 12px;
      background-color: var(--card-background);
      margin-bottom: 16px;
      box-shadow: 0 2px 8px var(--shadow-color);
      transition: all 0.3s ease;
      border-left: 3px solid var(--primary-color);
    }

    .comment:hover {
      box-shadow: 0 4px 12px var(--shadow-color);
      transform: translateY(-2px);
    }
    
    .comment.is-reply {
      margin-left: 40px;
      margin-top: 16px;
      border-left: 3px solid var(--accent-color);
    }
    
    .comment.is-accepted {
      border-left: 3px solid var(--success-color);
      background-color: var(--success-color-bg, rgba(76, 175, 80, 0.05));
    }
    
    .comment-vote-buttons {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      padding: 8px 6px;
      margin-right: 16px;
      border-radius: 8px;
      background-color: var(--card-background-alt);
    }
    
    .vote-btn {
      background: none;
      border: none;
      cursor: pointer;
      padding: 6px;
      border-radius: 50%;
      transition: all 0.3s ease;
      color: var(--text-muted);
      width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .vote-btn:hover:not(:disabled) {
      background-color: var(--hover-bg);
      transform: scale(1.1);
    }
    
    .vote-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    
    .vote-btn.upvoted {
      color: var(--upvote-color);
      background-color: var(--upvote-bg, rgba(76, 175, 80, 0.1));
      transform: scale(1.1);
    }
    
    .vote-btn.downvoted {
      color: var(--downvote-color);
      background-color: var(--downvote-bg, rgba(244, 67, 54, 0.1));
      transform: scale(1.1);
    }
    
    .vote-score {
      font-weight: 700;
      font-size: 14px;
      color: var(--text-color);
    }
    
    .comment-content {
      flex: 1;
    }
    
    .comment-meta {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      font-size: 13px;
      color: var(--text-muted);
      margin-bottom: 12px;
    }
    
    .author {
      font-weight: 600;
      color: var(--primary-color);
    }
    
    .solution-badge {
      color: var(--success-color);
      background-color: var(--success-color-bg, rgba(76, 175, 80, 0.1));
      padding: 4px 8px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 4px;
    }
    
    .comment-text {
      line-height: 1.6;
      margin-bottom: 12px;
      white-space: pre-wrap;
      word-wrap: break-word;
      color: var(--text-color);
      font-size: 15px;
    }
    
    .comment-actions {
      display: flex;
      gap: 16px;
    }
    
    .action-btn {
      background: none;
      border: none;
      cursor: pointer;
      padding: 6px 12px;
      border-radius: 16px;
      font-size: 13px;
      color: var(--text-muted);
      display: flex;
      align-items: center;
      gap: 6px;
      transition: all 0.3s ease;
    }
    
    .action-btn:hover {
      background-color: var(--hover-bg);
      color: var(--primary-color);
    }
    
    .accept-btn {
      color: var(--success-color);
    }
    
    .accept-btn:hover {
      background-color: var(--success-color-bg, rgba(76, 175, 80, 0.1));
      color: var(--success-color);
    }

    .edit-btn {
      color: var(--primary-color);
    }
    
    .edit-btn:hover {
      background-color: var(--primary-color-bg, rgba(33, 150, 243, 0.1));
      color: var(--primary-color);
    }

    .delete-btn {
      color: var(--error-color, #f44336);
    }
    
    .delete-btn:hover {
      background-color: var(--error-color-bg, rgba(244, 67, 54, 0.1));
      color: var(--error-color, #f44336);
    }
    
    .reply-form, .edit-form {
      background-color: var(--card-background-alt, rgba(0, 0, 0, 0.03));
      padding: 16px;
      border-radius: 8px;
      margin-top: 12px;
      border-left: 3px solid var(--primary-color);
      box-shadow: 0 2px 4px var(--shadow-color);
    }
    
    .edit-form {
      border-left: 3px solid var(--primary-color);
    }
    
    .replies {
      margin-top: 16px;
      padding-left: 20px;
      border-left: 2px solid var(--border-color);
    }
    
    .reply {
      margin-bottom: 12px;
    }
    
    .full-width {
      width: 100%;
    }
    
    .text-green-600 {
      color: var(--success-color);
    }

    .text-blue-500 {
      color: var(--upvote-color);
    }

    .text-red-500 {
      color: var(--downvote-color);
    }

    .text-gray-500 {
      color: var(--text-muted);
    }
  `]
})
export class CommentComponent implements OnInit {
  readonly ArrowUp = ArrowUp;
  readonly ArrowDown = ArrowDown;
  readonly Reply = Reply;
  readonly Clock = Clock;
  readonly CheckCircle = CheckCircle;
  readonly Edit = Edit;
  readonly Trash = Trash;

  @Input() comment!: Comment;
  @Input() postId!: number;
  @Input() isReply = false;
  @Input() isPostAuthor = false;
  @Output() voteChanged = new EventEmitter<{ commentId: number, isUpVote: boolean }>();
  @Output() replyAdded = new EventEmitter<{ parentId: number, reply: Comment }>();
  @Output() solutionMarked = new EventEmitter<number>();
  @Output() commentEdited = new EventEmitter<{ commentId: number, content: string }>();
  @Output() commentDeleted = new EventEmitter<number>();

  showReplyForm = false;
  showEditForm = false;
  replyForm: FormGroup;
  editForm: FormGroup;
  submittingReply = false;
  submittingEdit = false;
  isAuthenticated = false;
  isCommentAuthor = false;

  constructor(
    private fb: FormBuilder,
    private postService: PostService,
    private authService: AuthService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {
    this.replyForm = this.fb.group({
      content: ['', [Validators.required, Validators.minLength(1)]]
    });
    
    this.editForm = this.fb.group({
      content: ['', [Validators.required, Validators.minLength(1)]]
    });
  }

  ngOnInit(): void {
    this.isAuthenticated = this.authService.isAuthenticated();
    
    if (this.isAuthenticated && this.authService.getCurrentUser()) {
      this.isCommentAuthor = this.authService.getCurrentUser()!.id === this.comment.author.id;
    }
  }

  onVote(isUpVote: boolean): void {
    if (!this.isAuthenticated) return;
    this.voteChanged.emit({ commentId: this.comment.id, isUpVote });
  }

  acceptAnswer(): void {
    if (!this.isAuthenticated || !this.isPostAuthor) return;
    this.solutionMarked.emit(this.comment.id);
  }

  toggleReply(): void {
    this.showReplyForm = !this.showReplyForm;
    if (!this.showReplyForm) {
      this.replyForm.reset();
    }
  }

  cancelReply(): void {
    this.showReplyForm = false;
    this.replyForm.reset();
  }

  onSubmitReply(): void {
    if (this.replyForm.invalid || !this.isAuthenticated) return;

    this.submittingReply = true;
    const replyData = {
      content: this.replyForm.value.content,
      postId: this.postId,
      parentId: this.comment.id
    };

    this.postService.createComment(replyData).subscribe({
      next: (newReply) => {
        this.replyAdded.emit({ parentId: this.comment.id, reply: newReply });
        this.replyForm.reset();
        this.showReplyForm = false;
        this.submittingReply = false;
        this.snackBar.open('Reply posted!', 'Close', { duration: 2000 });
      },
      error: (error) => {
        console.error('Error posting reply:', error);
        this.submittingReply = false;
        
        if (error.status === 0 || error.status === 500) {
          setTimeout(() => {
            this.replyForm.reset();
            this.showReplyForm = false;
            this.replyAdded.emit({ parentId: this.comment.id, reply: null as any });
          }, 1000);
        } else {
          this.snackBar.open('Failed to post reply', 'Close', { duration: 3000 });
        }
      }
    });
  }

  onReplyVote(event: { commentId: number, isUpVote: boolean }): void {
    this.voteChanged.emit(event);
  }

  onNestedReply(event: { parentId: number, reply: Comment }): void {
    this.replyAdded.emit(event);
  }

  getTimeAgo(date: Date): string {
    const now = new Date();

    let commentDate;
    if (typeof date === 'string') {
      commentDate = new Date(date);
    } else {
      commentDate = new Date(date);
    }
    
    const timezoneOffset = now.getTimezoneOffset() * 60 * 1000;
    
    const diffMs = now.getTime() - commentDate.getTime();
    const diffInMinutes = Math.floor(diffMs / (1000 * 60));
    
    if (diffInMinutes >= 300 && diffInMinutes <= 360) {
      if (commentDate.toISOString().startsWith(now.toISOString().substring(0, 10))) {
        const serverNow = new Date(now.getTime() + timezoneOffset);
        if (Math.abs(serverNow.getTime() - commentDate.getTime()) < 60000) {
          return 'just now';
        }
      }
    }
    
    if (diffInMinutes < 1) return 'just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  }

  getScoreClass(score: number): string {
    if (score > 0) return 'text-blue-500';
    if (score < 0) return 'text-red-500';
    return 'text-gray-500';
  }

  toggleEdit(): void {
    this.showEditForm = !this.showEditForm;
    if (this.showEditForm) {
      this.editForm.patchValue({ content: this.comment.content });
    } else {
      this.editForm.reset();
    }
  }

  cancelEdit(): void {
    this.showEditForm = false;
    this.editForm.reset();
  }

  onSubmitEdit(): void {
    if (this.editForm.invalid || !this.isAuthenticated || !this.isCommentAuthor) return;

    this.submittingEdit = true;
    const commentData = {
      content: this.editForm.value.content,
      postId: this.postId,
      parentId: this.comment.parentId
    };

    this.postService.updateComment(this.comment.id, commentData).subscribe({
      next: (updatedComment) => {
        this.commentEdited.emit({ commentId: this.comment.id, content: updatedComment.content });
        this.showEditForm = false;
        this.submittingEdit = false;
        this.snackBar.open('Comment updated!', 'Close', { duration: 2000 });
      },
      error: (error) => {
        console.error('Error updating comment:', error);
        this.submittingEdit = false;
        this.snackBar.open('Failed to update comment', 'Close', { duration: 3000 });
      }
    });
  }

  confirmDelete(): void {
    if (!this.isAuthenticated || !this.isCommentAuthor) return;

    const dialogRef = this.dialog.open(EditDialogComponent, {
      width: '400px',
      data: {
        title: 'Delete Comment',
        message: 'Are you sure you want to delete this comment? This action cannot be undone.',
        confirmButtonText: 'Delete',
        cancelButtonText: 'Cancel'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.deleteComment();
      }
    });
  }

  private deleteComment(): void {
    this.postService.deleteComment(this.comment.id).subscribe({
      next: () => {
        this.commentDeleted.emit(this.comment.id);
        this.snackBar.open('Comment deleted successfully', 'Close', { duration: 2000 });
      },
      error: (error) => {
        console.error('Error deleting comment:', error);
        this.snackBar.open('Failed to delete comment', 'Close', { duration: 3000 });
      }
    });
  }
}