import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserDocument } from '../models/user-document.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class UserDocumentService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/users`;

  getDocuments(userId: string): Observable<UserDocument[]> {
    return this.http.get<UserDocument[]>(`${this.baseUrl}/${userId}/documents`);
  }

  uploadDocument(userId: string, file: File): Observable<UserDocument> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<UserDocument>(`${this.baseUrl}/${userId}/documents`, formData);
  }

  deleteDocument(userId: string, docId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${userId}/documents/${docId}`);
  }

  getFileBlob(userId: string, docId: string): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/${userId}/documents/${docId}/file`, { responseType: 'blob' });
  }

  getFileUrl(userId: string, docId: string): string {
    return `${this.baseUrl}/${userId}/documents/${docId}/file`;
  }
}
