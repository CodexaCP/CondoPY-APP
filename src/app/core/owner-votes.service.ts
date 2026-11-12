import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { OwnerVote, OwnerVoteCastRequest } from './votes.models';

@Injectable({ providedIn: 'root' })
export class OwnerVotesService {
  constructor(private http: HttpClient) {}

  getAll(): Observable<OwnerVote[]> {
    return this.http.get<OwnerVote[]>(`${environment.apiUrl}/me/votes`);
  }

  get(id: string): Observable<OwnerVote> {
    return this.http.get<OwnerVote>(`${environment.apiUrl}/me/votes/${id}`);
  }

  cast(id: string, request: OwnerVoteCastRequest): Observable<OwnerVote> {
    return this.http.post<OwnerVote>(`${environment.apiUrl}/me/votes/${id}/cast`, request);
  }
}
