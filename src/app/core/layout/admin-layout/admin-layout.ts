// layout.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ActivatedRoute,
  NavigationEnd,
  Router,
  RouterOutlet,
} from '@angular/router';
import { filter, map, mergeMap, Observable, of } from 'rxjs';
import { SidebarData } from '../../../components/layout/sidebar/sidebar';
import { SidebarComponent } from '../../../components/layout/sidebar/sidebar';
import { SidebarDataService } from '../../../services/sidebar-data.service';
// import { BreadCrumbDataService } from '../../../services/breadcrumb.data.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, CommonModule, SidebarComponent],
  templateUrl: './admin-layout.html',
})
export class AdminLayoutComponent {
  public sidebarData$: Observable<SidebarData>;
  // public breadcrumbData$: Observable<NavbarData>;
  constructor(
    private sidebarDataService: SidebarDataService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.sidebarData$ = this.getSidebarData();
    // this.breadcrumbData$ = this.breadcrumbDataService.breadcrumbData$;

    this.listenToRouteChanges();
  }
  getSidebarData(): Observable<SidebarData> {
    return of(this.sidebarDataService.getDefaultSidebar());
  }
  /* Navbar removed - commenting out navbar-related code
  getNavbarData(): Observable<NavbarData> {
    const navbarData: NavbarData = {
      breadcrumbIcon: 'ni ni-box-2',
      breadcrumbTitle: 'Products Barcode2',
      breadcrumbSection: 'Inventory',
      searchPlaceholder: 'Type here...',
      signInText: 'Sign Out',
      signInIcon: 'fa fa-user',
      configIcon: 'fa fa-cog',
      bellIcon: 'fa fa-bell',
      notifications: [],
    };
    return of(navbarData);
  }
  */
  private listenToRouteChanges() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        map(() => this.route),
        map((route) => {
          while (route.firstChild) route = route.firstChild;
          return route;
        }),
        filter((route) => route.outlet === 'primary'),
        mergeMap((route) => route.data)
      )
      .subscribe((data) => {
        // Breadcrumb updates commented out since navbar is hidden
        /*
        if (data && (data['breadcrumbTitle'] || data['breadcrumbIcon'])) {
          this.breadcrumbDataService.updateBreadCrumbData({
            breadcrumbIcon: data['breadcrumbIcon'] ?? 'fa fa-circle',
            breadcrumbTitle: data['breadcrumbTitle'] ?? 'Untitled',
            breadcrumbSection: data['breadcrumbSection'] ?? '',
          });
        }
        */
      });
  }
}
