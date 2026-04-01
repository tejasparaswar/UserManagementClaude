import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserAddress, UpsertUserAddressRequest } from '../models/user-address.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class UserAddressService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/users`;

  getAddress(userId: string): Observable<UserAddress | null> {
    return this.http.get<UserAddress | null>(`${this.baseUrl}/${userId}/address`);
  }

  saveAddress(userId: string, request: UpsertUserAddressRequest): Observable<UserAddress> {
    return this.http.put<UserAddress>(`${this.baseUrl}/${userId}/address`, request);
  }
}
