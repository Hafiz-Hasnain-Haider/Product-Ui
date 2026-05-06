// services/navbar-data.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { NavbarData } from '../components/layout/navbar/navbar';

@Injectable({ providedIn: 'root' })
export class BreadCrumbDataService {
  private breadcrumbDataSubject = new BehaviorSubject<NavbarData>({
    breadcrumbIcon: 'fa fa-home',
    breadcrumbTitle: 'Dashboard',
    breadcrumbSection: '',
    searchPlaceholder: 'Type here...',
    signInText: 'Sign Out',
    signInIcon: 'fa fa-user',
    configIcon: 'fa fa-cog',
    bellIcon: 'fa fa-bell',
    notifications: []
  });

  breadcrumbData$ = this.breadcrumbDataSubject.asObservable();

  updateBreadCrumbData(data: Partial<NavbarData>) {
    this.breadcrumbDataSubject.next({ ...this.breadcrumbDataSubject.value, ...data });
  }
}
