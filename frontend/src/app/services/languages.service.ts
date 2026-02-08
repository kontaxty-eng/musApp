import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Language {
  id: string;
  userId: string;
  code: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLanguageDto {
  code: string;
  name: string;
}

export interface UpdateLanguageDto {
  code?: string;
  name?: string;
}

@Injectable({
  providedIn: 'root',
})
export class LanguagesService {
  private apiUrl = environment.apiUrl || 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Language[]> {
    return this.http.get<Language[]>(`${this.apiUrl}/languages`);
  }

  getOne(id: string): Observable<Language> {
    return this.http.get<Language>(`${this.apiUrl}/languages/${id}`);
  }

  create(data: CreateLanguageDto): Observable<Language> {
    return this.http.post<Language>(`${this.apiUrl}/languages`, data);
  }

  update(id: string, data: UpdateLanguageDto): Observable<Language> {
    return this.http.patch<Language>(`${this.apiUrl}/languages/${id}`, data);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/languages/${id}`);
  }
}
