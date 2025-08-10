import { User } from './user.model';

export interface Post {
  id: number;
  title: string;
  content: string;
  author: User;
  category: Category;
  tags: string[];
  upVotes: number;
  downVotes: number;
  userVote?: 'up' | 'down';
  commentCount: number;
  createdAt: Date;
  updatedAt?: Date;
  isQuestion: boolean;
  isSolved?: boolean;
  acceptedAnswerId?: number;
}

export interface Category {
  id: number;
  name: string;
  description: string;
  color: string;
  icon: string;
  memberCount: number;
}

export interface CreatePostRequest {
  title: string;
  content: string;
  categoryId: number;
  tags: string[];
  isQuestion: boolean;
}

export interface Comment {
  id: number;
  content: string;
  author: User;
  postId: number;
  parentId?: number;
  upVotes: number;
  downVotes: number;
  userVote?: 'up' | 'down';
  createdAt: Date;
  updatedAt?: Date;
  isAccepted: boolean;
  replies: Comment[];
}

export interface CreateCommentRequest {
  content: string;
  postId: number;
  parentId?: number;
}

export interface VoteRequest {
  isUpVote: boolean;
}

export interface UpdateCommentRequest {
  content: string;
}