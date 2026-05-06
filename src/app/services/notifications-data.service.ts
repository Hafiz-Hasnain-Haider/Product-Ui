import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { NavbarData } from '../components/layout/navbar/navbar';
import { SidebarData } from '../components/layout/sidebar/sidebar';
import { SidebarDataService } from './sidebar-data.service';
import { ToastrService } from 'ngx-toastr';
export interface NotificationData {
  id: string;
  buttonText: string;
  buttonGradientFrom: string;
  buttonGradientTo: string;
  toastId: string;
  toastTitle: string;
  toastMessage: string;
  toastTime: string;
  toastIcon: string;
  toastIconColor: string;
  toastBgGradientFrom?: string;
  toastBgGradientTo?: string;
  toastTextColor?: string;
}
@Injectable({
  providedIn: 'root',
})
export class NotificationsDataService {
  constructor(
    private toastr: ToastrService,
    private sidebarDataService: SidebarDataService
  ) { }

  showSuccess(message: string, title?: string) {
    this.toastr.success(message, title || 'Success');
  }

  showError(message: string, title?: string) {
    this.toastr.error(message, title || 'Error');
  }

  showInfo(message: string, title?: string) {
    this.toastr.info(message, title || 'Info');
  }

  showWarning(message: string, title?: string) {
    this.toastr.warning(message, title || 'Warning');
  }

  getSidebarData(): Observable<SidebarData> {
    return of(this.sidebarDataService.getDefaultSidebar());
  }
  getNavbarData(): Observable<NavbarData> {
    const navbarData: NavbarData = {
      breadcrumbIcon: 'ni ni-box-2',
      breadcrumbTitle: 'Notifications',
      breadcrumbSection: 'Pages',
      searchPlaceholder: 'Type here...',
      signInText: 'Sign In',
      signInIcon: 'fa fa-user',
      configIcon: 'fa fa-cog',
      bellIcon: 'fa fa-bell',
      notifications: [
        {
          avatarUrl: '../../assets/img/team-2.jpg',
          title: 'New message from Laur',
          description: '13 minutes ago',
          time: '13 minutes ago',
        },
        {
          iconSvg: '../../assets/img/small-logos/logo-spotify.svg',
          title: 'New album by Travis Scott',
          description: '1 day',
          time: '1 day',
        },
        {
          iconSvg: 'credit-card',
          title: 'Payment successfully completed',
          description: '2 days',
          time: '2 days',
        },
      ],
    };
    return of(navbarData);
  }
  getNotificationsData(): Observable<NotificationData[]> {
    const notifications: NotificationData[] = [
      {
        id: 'success-notification',
        buttonText: 'success notification',
        buttonGradientFrom: 'from-emerald-500',
        buttonGradientTo: 'to-teal-400',
        toastId: 'limeToast',
        toastTitle: 'Soft UI Dashboard',
        toastMessage: 'Hello, world! This is a notification message.',
        toastTime: '11 mins ago',
        toastIcon: 'ni ni-check-bold',
        toastIconColor: 'text-lime-500',
      },
      {
        id: 'info-notification',
        buttonText: 'info notification',
        buttonGradientFrom: 'from-blue-700',
        buttonGradientTo: 'to-cyan-500',
        toastId: 'cyanToast',
        toastTitle: 'Soft UI Dashboard',
        toastMessage: 'Hello, world! This is a notification message.',
        toastTime: '11 mins ago',
        toastIcon: 'ni ni-bell-55',
        toastIconColor: 'text-white',
        toastBgGradientFrom: 'from-blue-700',
        toastBgGradientTo: 'to-cyan-500',
        toastTextColor: 'text-white',
      },
      {
        id: 'warning-notification',
        buttonText: 'warning notification',
        buttonGradientFrom: 'from-orange-500',
        buttonGradientTo: 'to-yellow-500',
        toastId: 'orangeToast',
        toastTitle: 'Soft UI Dashboard',
        toastMessage: 'Hello, world! This is a notification message.',
        toastTime: '11 mins ago',
        toastIcon: 'ni ni-spaceship',
        toastIconColor: 'text-yellow-400',
      },
      {
        id: 'danger-notification',
        buttonText: 'danger notification',
        buttonGradientFrom: 'from-red-600',
        buttonGradientTo: 'to-orange-600',
        toastId: 'redToast',
        toastTitle: 'Soft UI Dashboard',
        toastMessage: 'Hello, world! This is a notification message.',
        toastTime: '11 mins ago',
        toastIcon: 'ni ni-notification-70',
        toastIconColor:
          'text-transparent bg-gradient-to-tl from-red-600 to-orange-600 bg-clip-text',
      },
    ];
    return of(notifications);
  }
}
