import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private userSubject = new BehaviorSubject<any | null>(null);
  public user$: Observable<any | null> = this.userSubject.asObservable();

  // store parsed values for quick access
  public permissions: string[] = [];
  public rights: string[] = [];
  public userId: number | null = null;
  public fullName: string | null = null;
  public companyName: string | null = null;
  public userDetail: any | null = null;
  public appSettings: any;
  public client_token: any = localStorage.getItem('client_token');
  public phdr: any = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + this.client_token,
    },
    responseType: 'text',
    observe: 'response',
  };

  //apiUrl = 'https://posapi.piytech.com:82/api/';
  constructor() {}

  setUser(data: any) {
    if (data?.status === 'Ok') {
      this.permissions = data['permissions']
        ? JSON.parse(data['permissions'])
        : [];
      this.rights = this.permissions;

      this.userId = data['userDetail']?.userId ?? null;
      this.fullName = data['userDetail']?.fullName ?? null;
      this.companyName = data['userDetail']?.companyName ?? null;
      this.userDetail = data['userDetail'] ?? null;

      // push whole payload into observable stream
      this.userSubject.next({
        permissions: this.permissions,
        rights: this.rights,
        userId: this.userId,
        fullName: this.fullName,
        companyName: this.companyName,
        userDetail: this.userDetail,
      });
    } else {
      this.userSubject.next(null);
    }
  }

  clearUser() {
    this.permissions = [];
    this.rights = [];
    this.userId = null;
    this.fullName = null;
    this.companyName = null;
    this.userDetail = null;
    this.userSubject.next(null);
  }

  getUserSnapshot(): any | null {
    return this.userSubject.value;
  }

  hasPermission(permission: string): boolean {
    return this.permissions.includes(permission);
  }

  hasRole(role: string): boolean {
    return this.userDetail?.roles?.includes(role) ?? false;
  }
}
