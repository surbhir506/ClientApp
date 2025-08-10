import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { catchError, retry, tap, map, debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { Post, Category, CreatePostRequest, Comment, CreateCommentRequest, VoteRequest } from '../models/post.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PostService {
  private baseUrl = environment.apiUrl;
  private readonly apiUrl = `${environment.apiUrl}/Posts`;
  private readonly commentsUrl = `${environment.apiUrl}/Comments`;
  private readonly votesUrl = `${environment.apiUrl}/Votes`;

  constructor(
    private http: HttpClient,
    private auth: AuthService 
  ) {}

  getPosts(categoryId?: string, searchQuery?: string, sortBy: string = 'hot'): Observable<Post[]> {
    let params = new HttpParams();
    if (categoryId) params = params.set('categoryId', categoryId);
    if (searchQuery) params = params.set('searchQuery', searchQuery);
    params = params.set('sortBy', sortBy);

    return this.http.get<Post[]>(this.apiUrl, { params });
  }
  
  getSearchSuggestions(query: string): Observable<string[]> {
    if (!query || query.trim() === '') {
      return of([]);
    }
    
    let params = new HttpParams().set('searchQuery', query);
    
    return this.http.get<Post[]>(this.apiUrl, { params }).pipe(
      map(posts => {
        const suggestions = posts
          .map(post => post.title)
          .filter(title => title.toLowerCase().includes(query.toLowerCase()));
        
        return Array.from(new Set(suggestions)).slice(0, 5);
      })
    );
  }

  getPost(id: number): Observable<Post> {
    return this.http.get<Post>(`${this.apiUrl}/${id}`);
  }

  createPost(data: CreatePostRequest) {
    const token = this.auth.getToken();
    if (!token) {
      console.error('No authentication token found');
      return throwError(() => new Error('Authentication required'));
    }
    
    const headers = new HttpHeaders({ 
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
    
    console.log('Creating post with data:', data);
    console.log('API URL:', this.apiUrl);
    console.log('Using token:', token);
    
    return this.http.post<Post>(
      this.apiUrl,
      data,
      { headers }
    ).pipe(
      catchError(error => {
        console.error('Error creating post:', error);
        return throwError(() => error);
      })
    );
  }

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.apiUrl}/categories`);
  }

  getComments(postId: number): Observable<Comment[]> {
    return this.http.get<Comment[]>(`${this.commentsUrl}/post/${postId}`);
  }
  
  getUserComments(userId: string): Observable<Comment[]> {
    return this.http.get<Comment[]>(`${this.commentsUrl}/user/${userId}`);
  }
  
  getUpvotedComments(userId: string): Observable<Comment[]> {
    return this.http.get<Comment[]>(`${this.commentsUrl}/upvoted/${userId}`);
  }
  
  getDownvotedComments(userId: string): Observable<Comment[]> {
    return this.http.get<Comment[]>(`${this.commentsUrl}/downvoted/${userId}`);
  }

  createComment(request: CreateCommentRequest): Observable<Comment> {
    const token = this.auth.getToken();
    const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });
    
    return this.http.post<Comment>(this.commentsUrl, request, { headers })
      .pipe(
        catchError(error => {
          console.log('Error in createComment service:', error);
          if (error.status === 0 || error.status === 500) {
            console.log('Network error detected, the comment might still have been created');
          }
          return throwError(() => error);
        })
      );
  }

  votePost(postId: number, isUpVote: boolean): Observable<void> {
    const token = this.auth.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.post<void>(`${this.votesUrl}/post/${postId}`, { isUpVote }, { headers });
  }

  voteComment(commentId: number, isUpVote: boolean): Observable<void> {
    const token = this.auth.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.post<void>(`${this.votesUrl}/comment/${commentId}`, { isUpVote }, { headers });
  }

  markCommentAsAccepted(postId: number, commentId: number): Observable<void> {
    const token = this.auth.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.post<void>(`${this.apiUrl}/${postId}/accept-answer/${commentId}`, {}, { headers });
  }
  
  updatePost(id: number, data: CreatePostRequest): Observable<Post> {
    const token = this.auth.getToken();
    const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });
    return this.http.put<Post>(`${this.apiUrl}/${id}`, data, { headers });
  }

  deletePost(id: number): Observable<any> {
    const token = this.auth.getToken();
    const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });
    return this.http.delete<any>(`${this.apiUrl}/${id}`, { headers });
  }

  updateComment(id: number, data: CreateCommentRequest): Observable<Comment> {
    const token = this.auth.getToken();
    const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });
    return this.http.put<Comment>(`${this.commentsUrl}/${id}`, data, { headers });
  }

  deleteComment(id: number): Observable<any> {
    const token = this.auth.getToken();
    const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });
    return this.http.delete<any>(`${this.commentsUrl}/${id}`, { headers });
  }

}