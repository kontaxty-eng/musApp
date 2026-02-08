import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Language } from './languages.service';

export interface InfoLanguage {
  id: string;
  infoId: string;
  languageId: string;
  title: string;
  content: string;
  language: Language;
  createdAt: string;
  updatedAt: string;
}

export interface Info {
  id: string;
  title: string;
  content: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  languages: InfoLanguage[];
}

export interface CreateInfoDto {
  title: string;
  content: string;
}

export interface UpdateInfoDto {
  title?: string;
  content?: string;
}

export interface CreateInfoLanguageDto {
  languageId: string;
  title: string;
  content: string;
}

export interface UpdateInfoLanguageDto {
  languageId?: string;
  title?: string;
  content?: string;
}

@Injectable({
  providedIn: 'root',
})
export class InfosService {
  private apiUrl = environment.apiUrl || 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Info[]> {
    return this.http.get<Info[]>(`${this.apiUrl}/infos`);
  }

  getOne(id: string): Observable<Info> {
    return this.http.get<Info>(`${this.apiUrl}/infos/${id}`);
  }

  create(data: CreateInfoDto): Observable<Info> {
    return this.http.post<Info>(`${this.apiUrl}/infos`, data);
  }

  update(id: string, data: UpdateInfoDto): Observable<Info> {
    return this.http.patch<Info>(`${this.apiUrl}/infos/${id}`, data);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/infos/${id}`);
  }

  // Language methods
  addLanguage(infoId: string, data: CreateInfoLanguageDto): Observable<InfoLanguage> {
    return this.http.post<InfoLanguage>(`${this.apiUrl}/infos/${infoId}/languages`, data);
  }

  updateLanguage(infoId: string, languageId: string, data: UpdateInfoLanguageDto): Observable<InfoLanguage> {
    return this.http.patch<InfoLanguage>(`${this.apiUrl}/infos/${infoId}/languages/${languageId}`, data);
  }

  deleteLanguage(infoId: string, languageId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/infos/${infoId}/languages/${languageId}`);
  }
}
