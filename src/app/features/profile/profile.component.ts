import { Component, OnInit, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { PostService } from '../../core/services/post.service';
import { User, UpdateProfileRequest, UpdatePasswordRequest } from '../../core/models/user.model';
import { Post, Comment } from '../../core/models/post.model';
import { finalize } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatDialog, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, MatDialogModule, MatButtonModule]
})
export class ProfileComponent implements OnInit {
  currentUser: User | null = null;
  profileForm: FormGroup;
  passwordForm: FormGroup;
  profileSubmitting = false;
  passwordSubmitting = false;
  profileMessage = '';
  passwordMessage = '';
  profileSuccess = false;
  passwordSuccess = false;
  avatarPreview: string | null = null;
  avatarFile: File | null = null;
  activeTab = 'overview';

  userPosts: Post[] = [];
  userComments: Comment[] = [];
  upvotedPosts: Post[] = [];
  downvotedPosts: Post[] = [];
  upvotedComments: Comment[] = [];
  downvotedComments: Comment[] = [];
  isLoading = false;

  constructor(
    private authService: AuthService,
    private postService: PostService,
    private fb: FormBuilder,
    private dialog: MatDialog
  ) {
    this.profileForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]]
    });

    this.passwordForm = this.fb.group({
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validator: this.passwordMatchValidator });
  }

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user) {
        this.profileForm.patchValue({
          username: user.username,
          email: user.email
        });
        this.avatarPreview = user.avatar || null;

        this.loadUserContent();
      }
    });
  }

  passwordMatchValidator(g: FormGroup) {
    return g.get('newPassword')?.value === g.get('confirmPassword')?.value
      ? null : { 'mismatch': true };
  }

  onAvatarChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.avatarFile = input.files[0];

      const reader = new FileReader();
      reader.onload = () => {
        this.avatarPreview = reader.result as string;
      };
      reader.readAsDataURL(this.avatarFile);
    }
  }

  onProfileSubmit(): void {
    if (this.profileForm.invalid || !this.currentUser) {
      return;
    }

    this.profileSubmitting = true;
    this.profileMessage = '';
    this.profileSuccess = false;

    const request: UpdateProfileRequest = {
      userId: this.currentUser.id,
      username: this.profileForm.value.username,
      email: this.profileForm.value.email
    };

    if (this.avatarFile) {
      const reader = new FileReader();
      reader.readAsDataURL(this.avatarFile);
      reader.onload = () => {
        request.avatar = reader.result as string;
        this.submitProfileUpdate(request);
      };
    } else {
      this.submitProfileUpdate(request);
    }
  }

  private submitProfileUpdate(request: UpdateProfileRequest): void {
    this.authService.updateProfile(request)
      .pipe(finalize(() => this.profileSubmitting = false))
      .subscribe({
        next: (response) => {
          this.profileMessage = response.message;
          this.profileSuccess = response.success;
          if (response.success) {
            this.avatarFile = null;
          }
        },
        error: (error) => {
          this.profileMessage = error.error?.message || 'An error occurred while updating your profile.';
          this.profileSuccess = false;
        }
      });
  }

  onPasswordSubmit(): void {
    if (this.passwordForm.invalid || !this.currentUser) {
      return;
    }

    this.passwordSubmitting = true;
    this.passwordMessage = '';
    this.passwordSuccess = false;

    const request: UpdatePasswordRequest = {
      userId: this.currentUser.id,
      currentPassword: this.passwordForm.value.currentPassword,
      newPassword: this.passwordForm.value.newPassword
    };

    this.authService.updatePassword(request)
      .pipe(finalize(() => this.passwordSubmitting = false))
      .subscribe({
        next: (response) => {
          this.passwordMessage = response.message;
          this.passwordSuccess = response.success;
          if (response.success) {
            this.passwordForm.reset();
          }
        },
        error: (error) => {
          this.passwordMessage = error.error?.message || 'An error occurred while updating your password.';
          this.passwordSuccess = false;
        }
      });
  }

  loadUserContent(): void {
    if (!this.currentUser) return;
    
    this.isLoading = true;
    
    this.postService.getPosts(undefined, undefined, 'new').subscribe({
      next: (posts) => {
        this.userPosts = posts.filter(post => post.author.id === this.currentUser?.id);

        this.upvotedPosts = posts.filter(post => post.userVote === 'up');

        this.downvotedPosts = posts.filter(post => post.userVote === 'down');
        
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading user posts:', error);
        this.isLoading = false;
      }
    });

    if (this.currentUser) {
      this.postService.getUserComments(this.currentUser.id).subscribe({
        next: (comments) => {
          this.userComments = comments;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading user comments:', error);
          this.isLoading = false;
        }
      });
      
      this.postService.getUpvotedComments(this.currentUser.id).subscribe({
        next: (comments) => {
          this.upvotedComments = comments;
        },
        error: (error) => {
          console.error('Error loading upvoted comments:', error);
        }
      });
      
      this.postService.getDownvotedComments(this.currentUser.id).subscribe({
        next: (comments) => {
          this.downvotedComments = comments;
        },
        error: (error) => {
          console.error('Error loading downvoted comments:', error);
        }
      });
    }
  }
  
  showReputationRules(): void {
    const dialogRef = this.dialog.open(ReputationRulesDialog, {
      width: '600px',
      data: { reputation: this.currentUser?.reputation }
    });
  }
}

@Component({
  selector: 'reputation-rules-dialog',
  template: `
    <h2 mat-dialog-title>Reputation System</h2>
    <mat-dialog-content>
      <p>Your current reputation: <strong>{{ data.reputation }}</strong></p>
      <h3>How to Earn Reputation</h3>
      <ul>
        <li><strong>+5 points</strong> - When your post is upvoted</li>
        <li><strong>+10 points</strong> - When your comment is upvoted</li>
        <li><strong>+15 points</strong> - When your answer is accepted</li>
        <li><strong>+2 points</strong> - When you upvote a post or comment</li>
      </ul>
      
      <h3>Reputation Penalties</h3>
      <ul>
        <li><strong>-2 points</strong> - When your post is downvoted</li>
        <li><strong>-1 point</strong> - When your comment is downvoted</li>
        <li><strong>-1 point</strong> - When you downvote a post or comment</li>
      </ul>
      
      <h3>Reputation Privileges</h3>
      <ul>
        <li><strong>15+ reputation</strong> - Upvote posts and comments</li>
        <li><strong>50+ reputation</strong> - Comment on any post</li>
        <li><strong>125+ reputation</strong> - Downvote posts and comments</li>
        <li><strong>350+ reputation</strong> - Access to moderation tools</li>
        <li><strong>1000+ reputation</strong> - Edit other users' posts</li>
      </ul>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Close</button>
    </mat-dialog-actions>
  `,
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, CommonModule]
})
export class ReputationRulesDialog {
  constructor(@Inject(MAT_DIALOG_DATA) public data: {reputation: number}) {}
}
