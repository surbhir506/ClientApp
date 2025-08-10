export enum NotificationType {
  POST_UPVOTED = 'POST_UPVOTED',
  POST_DOWNVOTED = 'POST_DOWNVOTED',
  COMMENT_UPVOTED = 'COMMENT_UPVOTED',
  COMMENT_DOWNVOTED = 'COMMENT_DOWNVOTED',
  POST_ADDED = 'POST_ADDED',
  POST_UPDATED = 'POST_UPDATED',
  POST_DELETED = 'POST_DELETED',
  COMMENT_ADDED = 'COMMENT_ADDED',
  COMMENT_UPDATED = 'COMMENT_UPDATED',
  COMMENT_DELETED = 'COMMENT_DELETED',
  REPLY_ADDED = 'REPLY_ADDED',
  POST_ACCEPTED = 'POST_ACCEPTED',
  BADGE_EARNED = 'BADGE_EARNED',
  SYSTEM_NOTIFICATION = 'SYSTEM_NOTIFICATION'
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
  targetId?: number; // Post ID or Comment ID
  targetTitle?: string; // Post title or Comment content preview
  users?: string[]; // List of usernames who performed the action as "user1, user2 + 8 more users"
  userCount?: number; // Count of users who performed the action
}

export interface NotificationCountResponse {
  count: number;
}