import { Injectable, OnDestroy } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Notification, NotificationType, NotificationCountResponse } from '../models/notification.model';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class NotificationService implements OnDestroy {
  private baseUrl = `${environment.apiUrl}/Notifications`;
  private notifications = new BehaviorSubject<Notification[]>([]);
  private unreadCount = new BehaviorSubject<number>(0);
  private toastNotification = new Subject<Notification>();

  notifications$ = this.notifications.asObservable();
  unreadCount$ = this.unreadCount.asObservable();
  toastNotification$ = this.toastNotification.asObservable();

  private pollingInterval: any = null;
  private readonly POLLING_TIME = 30000;

  constructor(
    private http: HttpClient,
    private snackBar: MatSnackBar,
    private authService: AuthService
  ) {
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.setupNotificationPolling();
      } else {
        this.clearNotificationPolling();
        // Reset notifications when logged out
        this.notifications.next([]);
        this.unreadCount.next(0);
      }
    });
  }

  setupNotificationPolling(): void {
    this.clearNotificationPolling();
    
    this.loadNotificationsWithoutToasts();
    
    this.pollingInterval = setInterval(() => {
      this.loadNotifications();
    }, this.POLLING_TIME);
  }

  clearNotificationPolling(): void {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
  }

  // Get all notifications for the current user
  private initialLoadComplete = false;
  private isInitialLoad = true;
  
  loadNotificationsWithoutToasts(): void {
    const token = this.authService.getToken();
    if (!token) return;
  
    const headers = new HttpHeaders({ 'Authorization': `Bearer ${token}` });
    
    this.http.get<Notification[]>(this.baseUrl, { headers })
      .subscribe(notifications => {
        // Update notifications list
        this.notifications.next(notifications);
        this.updateUnreadCount(notifications);
        
        // Mark that initial load is complete
        this.initialLoadComplete = true;
        this.isInitialLoad = false;
      });
  }
  
  // Get all notifications with toast display for new ones
  loadNotifications(): void {
    const token = this.authService.getToken();
    if (!token) return;
  
    const headers = new HttpHeaders({ 'Authorization': `Bearer ${token}` });
    
    this.http.get<Notification[]>(this.baseUrl, { headers })
      .subscribe(notifications => {
        if (this.isInitialLoad) {
          this.isInitialLoad = false;
          this.notifications.next(notifications);
          this.updateUnreadCount(notifications);
          return;
        }
        
        // Get current notifications to compare
        const currentNotifications = this.notifications.value;
        
        // Find new notifications that weren't in the previous list
        const newNotifications = notifications.filter(newNotif => 
          !currentNotifications.some(existingNotif => existingNotif.id === newNotif.id)
        );
        
        // Update notifications list
        this.notifications.next(notifications);
        this.updateUnreadCount(notifications);
        
        // Show toasts for new notifications immediately if user is authenticated at login or signup
        if (this.authService.isAuthenticated() && newNotifications.length > 0) {
          // Only show toasts for the most recent 3 notifications
          newNotifications
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 3)
            .forEach(notification => {
              this.showToast(notification);
            });
        }
      });
  }

  // Get unread notification count
  getUnreadCount(): Observable<number> {
    const token = this.authService.getToken();
    if (!token) return new Observable<number>(observer => observer.next(0));

    const headers = new HttpHeaders({ 'Authorization': `Bearer ${token}` });
    
    return this.http.get<NotificationCountResponse>(`${this.baseUrl}/unread-count`, { headers })
      .pipe(
        map(response => response.count),
        tap(count => this.unreadCount.next(count))
      );
  }

  // Mark a notification as read
  markAsRead(notificationId: string): Observable<void> {
    const token = this.authService.getToken();
    const headers = new HttpHeaders({ 'Authorization': `Bearer ${token}` });
    
    return this.http.put<void>(`${this.baseUrl}/${notificationId}/read`, {}, { headers })
      .pipe(
        tap(() => {
          const currentNotifications = this.notifications.value;
          const updatedNotifications = currentNotifications.map(notification => {
            if (notification.id === notificationId) {
              return { ...notification, isRead: true };
            }
            return notification;
          });
          
          this.notifications.next(updatedNotifications);
          this.updateUnreadCount(updatedNotifications);
        })
      );
  }

  // Mark all notifications as read
  markAllAsRead(): Observable<void> {
    const token = this.authService.getToken();
    const headers = new HttpHeaders({ 'Authorization': `Bearer ${token}` });
    
    return this.http.put<void>(`${this.baseUrl}/mark-all-read`, {}, { headers })
      .pipe(
        tap(() => {
          const currentNotifications = this.notifications.value;
          const updatedNotifications = currentNotifications.map(notification => {
            return { ...notification, isRead: true };
          });
          
          this.notifications.next(updatedNotifications);
          this.unreadCount.next(0);
        })
      );
  }

  showToast(notification: Notification): void {
    this.toastNotification.next(notification);
  }

  processNewNotification(notification: Notification): void {
    const currentNotifications = this.notifications.value;
    const existingNotification = currentNotifications.find(n => n.id === notification.id); // check if it already exists
    if (!existingNotification) {
      // Only add if it's a new notification else ignore
      this.notifications.next([notification, ...currentNotifications]);
      
      // Update unread count
      this.updateUnreadCount([notification, ...currentNotifications]);
      
      // Show toast if user is logged in - immediately
      if (this.authService.isAuthenticated()) {
        this.showToast(notification);
      }
    }
  }

  private updateUnreadCount(notifications: Notification[]): void {
    const count = notifications.filter(n => !n.isRead).length;
    this.unreadCount.next(count);
  }

  // Format notification message based on type and count
  getNotificationMessage(notification: Notification): string {
    switch (notification.type) {
      case NotificationType.POST_UPVOTED:
        return `Your post was upvoted`;
      case NotificationType.POST_DOWNVOTED:
        return `Your post was downvoted`;
      case NotificationType.COMMENT_ADDED:
        return `Someone commented on your post`;
      case NotificationType.COMMENT_UPVOTED:
        return `Your comment was upvoted`;
      case NotificationType.COMMENT_DOWNVOTED:
        return `Your comment was downvoted`;
      case NotificationType.REPLY_ADDED:
        return `Someone replied to your comment`;
      case NotificationType.POST_ACCEPTED:
        return `Your answer was accepted`;
      // case NotificationType.BADGE_EARNED:
      //   return `You earned a new badge: ${notification.message}`;
      case NotificationType.SYSTEM_NOTIFICATION:
        return notification.message || 'System notification';
      default:
        return notification.message || 'New notification';
    }
  }

  ngOnDestroy(): void {
    this.clearNotificationPolling();
  }
}