import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { NotificationService } from '../../../core/services/notification.service';
import { AuthService } from '../../../core/services/auth.service';
import { Notification } from '../../../core/models/notification.model';

@Component({
  selector: 'app-notification-toast',
  templateUrl: './notification-toast.component.html',
  styleUrls: ['./notification-toast.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    RouterModule
  ],
  animations: [
    trigger('toastAnimation', [
      state('void', style({
        transform: 'translateX(100%)',
        opacity: 0
      })),
      state('visible', style({
        transform: 'translateX(0)',
        opacity: 1
      })),
      transition('void => visible', animate('50ms ease-out')),
      transition('visible => void', animate('50ms ease-in'))
    ])
  ]
})
export class NotificationToastComponent implements OnInit, OnDestroy {
  activeToasts: { notification: Notification, visible: boolean }[] = [];
  private subscription: Subscription = new Subscription();
  private isAuthenticated = false;
  
  constructor(
    private notificationService: NotificationService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.subscription.add(
      this.authService.currentUser$.subscribe(user => {
        this.isAuthenticated = !!user;
        
        if (!this.isAuthenticated) {
          this.activeToasts = [];
        }
      })
    );
    
    this.subscription.add(
      this.notificationService.toastNotification$.subscribe(notification => {
        if (this.isAuthenticated) {
          this.showToast(notification);
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  showToast(notification: Notification): void {
    const toast = { notification, visible: true };
    this.activeToasts.push(toast);
    
    setTimeout(() => {
      toast.visible = false;
      
      setTimeout(() => {
        const index = this.activeToasts.indexOf(toast);
        if (index > -1) {
          this.activeToasts.splice(index, 1);
        }
      }, 50);
    }, 3000);
  }

  closeToast(toast: { notification: Notification, visible: boolean }): void {
    toast.visible = false;
    
    setTimeout(() => {
      const index = this.activeToasts.indexOf(toast);
      if (index > -1) {
        this.activeToasts.splice(index, 1);
      }
    }, 50);
  }

  markAsRead(notification: Notification): void {
    if (!notification.isRead) {
      this.notificationService.markAsRead(notification.id!).subscribe();
    }
  }
}