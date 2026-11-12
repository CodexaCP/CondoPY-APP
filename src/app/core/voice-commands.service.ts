import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ClonePeriodResult, ExpensePeriodRequest, MorosityUnit, VoiceCommandInterpretation } from './voice.models';

// Endpoints de los comandos de voz: interpretar la frase, listar morosos y crear/clonar el período (tras confirmar).
@Injectable({ providedIn: 'root' })
export class VoiceCommandsService {
  private readonly api = environment.apiUrl;

  constructor(private http: HttpClient) {}

  interpret(text: string, buildingId?: string): Observable<VoiceCommandInterpretation> {
    let params = new HttpParams().set('text', text);
    if (buildingId) params = params.set('buildingId', buildingId);
    return this.http.get<VoiceCommandInterpretation>(`${this.api}/voice-commands/interpret`, { params });
  }

  getMorosityUnits(buildingId?: string, dueOnOrBefore?: string | null): Observable<MorosityUnit[]> {
    let params = new HttpParams();
    if (buildingId) params = params.set('buildingId', buildingId);
    if (dueOnOrBefore) params = params.set('dueOnOrBefore', dueOnOrBefore);
    return this.http.get<MorosityUnit[]>(`${this.api}/morosity/units`, { params });
  }

  createPeriod(req: ExpensePeriodRequest): Observable<{ id: string; name: string }> {
    return this.http.post<{ id: string; name: string }>(`${this.api}/expense-periods`, req);
  }

  clonePeriod(id: string): Observable<ClonePeriodResult> {
    return this.http.post<ClonePeriodResult>(`${this.api}/expense-periods/${id}/clone`, {});
  }
}
