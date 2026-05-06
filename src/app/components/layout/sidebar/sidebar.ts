import { Component, Input, computed, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { PerfectScrollbarDirective } from './perfect-scrollbar.directive';
import { filter, Subscription } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
export interface SidebarMenuItem {
  title: string;
  icon: string;
  route?: string;
  isActive?: boolean;
  miniText: string;
  children?: SidebarMenuItem[];
  isExpanded?: boolean;
}
export interface SidebarSection {
  title: string;
  icon: string;
  iconColor?: string;
  isExpanded?: boolean;
  isActive?: boolean;
  items: SidebarMenuItem[];
  showHeader?: boolean;
  headerTitle?: string;
  route?: string;
}
export interface SidebarFooter {
  enabled?: boolean;
  image?: string;
  imageAlt?: string;
  title?: string;
  description?: string;
  buttonText?: string;
  buttonUrl?: string;
  buttonTarget?: '_blank' | '_self';
  buttonClasses?: string;
}
export interface SidebarData {
  logoUrl: string;
  logoAltUrl: string;
  logoText: string;
  sections: SidebarSection[];
  showFooter?: boolean;
  footer?: SidebarFooter;
}
@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, PerfectScrollbarDirective],
  templateUrl: './sidebar.html',
})
export class SidebarComponent implements OnInit, OnDestroy {
  @Input() theme: 'default' | 'transparent' = 'default';
  @Input() mode: 'default' | 'vr' = 'default';
  @Input() data: SidebarData = {
    logoUrl: './assets/img/logo-ct-dark.png',
    logoAltUrl: './assets/img/logo-ct.png',
    logoText: 'EST Dashboard',
    sections: [],
  };
  @Input() title: string = 'EST Dashboard';
  private routerSubscription?: Subscription;
  private readonly sidebarTranslations: Record<string, string> = {
    Inventory: 'انوینٹری',
    Product: 'پروڈکٹ',
    Barcode: 'بارکوڈ',
    Category: 'زمرہ',
    'Price Groups': 'پرائس گروپس',
    Sale: 'فروخت',
    'All Sales': 'تمام فروخت',
    'New Sale': 'نئی فروخت',
    'Sales Return': 'فروخت واپسی',
    Customers: 'کسٹمرز',
    'Add Customer': 'نیا کسٹمر',
    'All Customers': 'تمام کسٹمرز',
    Reports: 'رپورٹس',
    'Stock Report': 'اسٹاک رپورٹ',
    'Sales Report': 'سیلز رپورٹ',
    Settings: 'سیٹنگز',
    Notifications: 'نوٹیفیکیشنز',
    Company: 'کمپنی',
    Branch: 'برانچ',
  };
  private readonly sidebarTranslationKeys: Record<string, string> = {
    'EST Software': 'sidebar.logoText',
    Inventory: 'sidebar.inventory',
    Product: 'sidebar.product',
    Barcode: 'sidebar.barcode',
    Category: 'sidebar.category',
    'Price Groups': 'sidebar.priceGroups',
    Sale: 'sidebar.sale',
    Customers: 'sidebar.customers',
    'Add Customer': 'sidebar.addCustomer',
    'All Customers': 'sidebar.allCustomers',
    'All Sales': 'sidebar.allSales',
    'New Sale': 'sidebar.newSale',
    'Sales Return': 'sidebar.salesReturn',
    Ledger: 'sidebar.ledger',
    Reports: 'sidebar.reports',
    'Stock Report': 'sidebar.stockReport',
    'Sales Report': 'sidebar.salesReport',
    Settings: 'sidebar.settings',
    Notifications: 'sidebar.notifications',
    Company: 'sidebar.company',
    Branch: 'sidebar.branch',
  };
  constructor(
    private router: Router,
    private translocoService: TranslocoService
  ) { }
  ngOnInit(): void {
    // Subscribe to navigation changes to detect current route
    this.routerSubscription = this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        this.updateActiveState();
      });
    // Update initial active state
    this.updateActiveState();
  }
  ngOnDestroy(): void {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }
  private updateActiveState(): void {
    const currentUrl = this.router.url;
    // Clear all active states
    this.clearAllActiveStates();
    // Find and mark the active element corresponding to the current route
    this.findAndMarkActiveItem(currentUrl);
  }
  private clearAllActiveStates(): void {
    this.data.sections.forEach((section) => {
      section.isExpanded = false;
      section.isActive = false;
      if (section.items) {
        section.items.forEach((item) => {
          item.isActive = false;
          if (item.children) {
            item.children.forEach((child) => {
              child.isActive = false;
            });
          }
        });
      }
    });
  }
  private findAndMarkActiveItem(currentUrl: string): void {
    this.data.sections.forEach((section, sectionIndex) => {
      // Check if the section has a matching route (enlace directo sin items)
      if (
        section.route &&
        (!section.items || section.items.length === 0) &&
        this.isRouteMatch(section.route, currentUrl)
      ) {
        section.isActive = true;
        return;
      }
      // Check if the section has a matching route
      if (section.route && this.isRouteMatch(section.route, currentUrl)) {
        section.isExpanded = true;
        return;
      }
      // Check section items
      if (section.items) {
        let hasActiveItem = false;
        section.items.forEach((item, itemIndex) => {
          // Check if the item has a matching route
          if (item.route && this.isRouteMatch(item.route, currentUrl)) {
            section.isExpanded = true;
            item.isActive = true;
            hasActiveItem = true;
            return;
          }
          // Check item children
          if (item.children) {
            item.children.forEach((child) => {
              if (child.route && this.isRouteMatch(child.route, currentUrl)) {
                section.isExpanded = true;
                item.isExpanded = true;
                item.isActive = true; // Marcar el elemento padre como activo cuando un hijo está activo
                child.isActive = true;
                hasActiveItem = true;
                return;
              }
            });
          }
        });
        // Only mark the section as active if it has an active item
        if (hasActiveItem) {
          section.isActive = true;
        }
      }
    });
  }
  private isRouteMatch(route: string, currentUrl: string): boolean {
    // Normalize routes for comparison
    const normalizedRoute = route.startsWith('/') ? route : `/${route}`;
    const normalizedCurrentUrl = currentUrl.startsWith('/')
      ? currentUrl
      : `/${currentUrl}`;
    // Exact comparison (highest priority)
    if (normalizedRoute === normalizedCurrentUrl) {
      return true;
    }
    // For VR routes, we need a more specific comparison
    if (
      normalizedRoute.includes('/virtual-reality/') &&
      normalizedCurrentUrl.includes('/virtual-reality/')
    ) {
      const routeParts = normalizedRoute.split('/');
      const currentParts = normalizedCurrentUrl.split('/');
      // Compare all relevant segments
      if (routeParts.length >= 4 && currentParts.length >= 4) {
        // Verify that dashboard, virtual-reality and the specific subsegment match
        return (
          routeParts[1] === currentParts[1] &&
          routeParts[2] === currentParts[2] &&
          routeParts[3] === currentParts[3]
        );
      }
    }
    // For other dashboard routes, more specific comparison
    if (
      normalizedRoute.includes('/dashboard/') &&
      normalizedCurrentUrl.includes('/dashboard/')
    ) {
      const routeParts = normalizedRoute.split('/');
      const currentParts = normalizedCurrentUrl.split('/');
      // If both have 'dashboard' and the next segment matches exactly
      if (routeParts.length >= 3 && currentParts.length >= 3) {
        // For simple routes like /dashboard/default
        if (routeParts.length === 3 && currentParts.length === 3) {
          return routeParts[2] === currentParts[2];
        }
        // For routes with subsegments, verify they match exactly
        if (routeParts.length === currentParts.length) {
          return routeParts.every(
            (part, index) => part === currentParts[index]
          );
        }
      }
    }
    // Comparison for routes that end with the pattern (only for non-dashboard routes)
    if (
      !normalizedRoute.includes('/dashboard/') &&
      normalizedCurrentUrl.startsWith(normalizedRoute)
    ) {
      return true;
    }
    return false;
  }
  sidebarClasses = computed(() => {
    const isRtl = document.dir === 'rtl';
    const mobileTransformClass = isRtl ? 'translate-x-full' : '-translate-x-full';
    const mobilePositionClass = isRtl ? 'right-0 left-auto' : 'left-0 right-auto';

    if (this.mode === 'vr') {
      return `dark:bg-slate-850 xl:animate-fade-up xl:scale-60 ease-in-out z-990 max-w-64 xl:shadow-xl fixed inset-y-0 ${mobilePositionClass} xl:ml-4 block w-full ${mobileTransformClass} flex-wrap items-center justify-between overflow-y-auto border-0 bg-white p-0 shadow-none transition-all duration-200 xl:left-[18%] xl:mt-6 xl:translate-x-0`;
    }
    const baseClasses =
      `fixed inset-y-0 ${mobilePositionClass} flex-wrap items-center justify-between block w-full p-0 overflow-y-auto ${mobileTransformClass} border-0 shadow-none  z-990 max-w-64 xl:translate-x-0`;
    return this.theme === 'transparent'
      ? `${baseClasses} bg-transparent`
      : `${baseClasses} bg-white dark:bg-slate-850`;
  });
  closeButtonClasses = computed(() => {
    const isRtl = document.dir === 'rtl';
    const positionClass = isRtl ? 'left-0 right-auto' : 'right-0 left-auto';
    const baseClasses = `absolute top-0 ${positionClass} p-4 opacity-50 cursor-pointer fa fa-times xl:hidden`;
    return this.theme === 'transparent'
      ? `${baseClasses} text-white`
      : `${baseClasses} text-slate-400 dark:text-white`;
  });
  logoLinkClasses = computed(() => {
    const baseClasses = 'block px-8 py-6 m-0 text-sm whitespace-nowrap';
    return this.theme === 'transparent'
      ? `${baseClasses} text-white`
      : `${baseClasses} text-slate-700 dark:text-white`;
  });
  logoDarkClasses = computed(() => {
    return this.theme === 'transparent'
      ? 'hidden'
      : 'inline-block h-full max-w-full max-h-8 dark:hidden';
  });
  logoLightClasses = computed(() => {
    return this.theme === 'transparent'
      ? 'inline-block h-full max-w-full max-h-8'
      : 'hidden h-full max-w-full max-h-8 dark:inline-block';
  });
  dividerClasses = computed(() => {
    return this.theme === 'transparent'
      ? 'h-px mt-0 bg-transparent bg-gradient-to-r from-transparent via-white to-transparent'
      : 'h-px mt-0 bg-transparent bg-gradient-to-r from-transparent via-black/40 to-transparent dark:bg-gradient-to-r dark:from-transparent dark:via-white dark:to-transparent';
  });
  primaryLinkClasses = computed(() => (isActive = false) => {
    const baseClasses =
      "after:ease-in-out after:font-awesome-5-free ease-in-out text-sm leading-default py-2.7 my-0 mx-2 flex items-center whitespace-nowrap px-4 shadow-none transition-all after:ml-auto after:inline-block after:font-bold after:antialiased after:transition-all after:duration-200 after:content-['\\f107']";
    if (this.theme === 'transparent') {
      return isActive
        ? `${baseClasses} rounded-lg bg-blue-500/30 font-semibold text-white after:rotate-180 after:text-white`
        : `${baseClasses} font-medium text-white after:text-white/80`;
    } else {
      return isActive
        ? `${baseClasses} rounded-lg bg-blue-500/30 font-semibold text-slate-700 after:rotate-180 after:text-slate-800 dark:after:text-white dark:text-white dark:opacity-80`
        : `${baseClasses} font-medium text-slate-500 after:text-slate-800/50 dark:text-white dark:opacity-80 dark:after:text-white/50`;
    }
  });
  primaryIconClasses = computed(() => (icon: string, colorClass = '') => {
    const baseClasses = `text-sm leading-normal ${icon}`;
    if (this.theme === 'transparent') {
      return `${baseClasses} text-white`;
    } else {
      return colorClass
        ? `${baseClasses} ${colorClass}`
        : `${baseClasses} text-blue-500`;
    }
  });
  primaryTextClasses = computed(() => {
    const baseClasses =
      'ml-1 duration-300 opacity-100 pointer-events-none ease';
    return this.theme === 'transparent'
      ? `${baseClasses} text-white`
      : `${baseClasses} text-slate-700 dark:text-white`;
  });
  secondaryLinkClasses = computed(() => (isActive = false) => {
    const baseClasses =
      'ease-in-out py-2 ml-5.4 pl-4 leading-default text-sm relative my-0 mr-2 flex items-center whitespace-nowrap bg-transparent pr-4 shadow-none transition-colors';
    if (this.theme === 'transparent') {
      return isActive
        ? `${baseClasses} rounded-lg bg-blue-500/30 font-semibold text-white`
        : `${baseClasses} font-medium text-white/80`;
    } else {
      return isActive
        ? `${baseClasses} rounded-lg bg-blue-500/30 font-semibold text-slate-800 dark:text-white dark:opacity-100`
        : `${baseClasses} font-medium text-slate-800/50 dark:text-white dark:opacity-60`;
    }
  });
  thirdLevelLinkClasses = computed(() => (isActive = false) => {
    const baseClasses =
      'ease-in-out py-2 ml-5.4 pl-4 text-3.2 relative my-0 mr-2 flex items-center whitespace-nowrap bg-transparent pr-4 shadow-none transition-colors';
    if (this.theme === 'transparent') {
      return isActive
        ? `${baseClasses} rounded-lg bg-blue-500/30 font-semibold text-white`
        : `${baseClasses} font-medium text-white/80`;
    } else {
      return isActive
        ? `${baseClasses} rounded-lg bg-blue-500/30 font-semibold text-slate-800 dark:text-white dark:opacity-100`
        : `${baseClasses} font-medium text-slate-800/50 dark:text-white dark:opacity-60`;
    }
  });
  secondaryLinkWithChildrenClasses = computed(
    () =>
      (isExpanded = false, isActive = false) => {
        const baseClasses =
          "after:ease-in-out after:font-awesome-5-free ease-in-out py-2 ml-5.4 pl-4 leading-default text-sm relative my-0 mr-2 flex items-center whitespace-nowrap bg-transparent pr-4 shadow-none transition-colors after:ml-auto after:inline-block after:font-bold after:antialiased after:transition-all after:duration-200 after:content-['\\f107']";
        if (this.theme === 'transparent') {
          if (isActive) {
            return `${baseClasses} rounded-lg bg-blue-500/30 font-semibold text-white after:rotate-180 after:text-white`;
          }
          return isExpanded
            ? `${baseClasses} font-medium text-white after:rotate-180 after:text-white`
            : `${baseClasses} font-medium text-white/80 after:text-white/50`;
        } else {
          if (isActive) {
            return `${baseClasses} rounded-lg bg-blue-500/30 font-semibold text-slate-800 dark:text-white dark:opacity-100 after:rotate-180 after:text-slate-800 dark:after:text-white`;
          }
          return isExpanded
            ? `${baseClasses} font-medium text-slate-800/50 after:rotate-180 after:text-slate-800/50 dark:text-white dark:opacity-60 dark:after:text-white/50`
            : `${baseClasses} font-medium text-slate-800/50 after:text-slate-800/50 dark:text-white dark:opacity-60 dark:after:text-white/50`;
        }
      }
  );
  sectionHeaderClasses = computed(() => {
    const baseClasses =
      'pl-6 ml-2 text-xs font-bold leading-tight uppercase opacity-60';
    return this.theme === 'transparent'
      ? `${baseClasses} text-white`
      : `${baseClasses} text-slate-700 dark:text-white`;
  });
  footerContainerClasses = computed(() => {
    return 'mx-4 my-4';
  });
  footerCardClasses = computed(() => {
    return 'relative flex flex-col min-w-0 break-words bg-transparent border-0 shadow-none rounded-2xl bg-clip-border';
  });
  footerImageClasses = computed(() => {
    return 'w-3/5 mx-auto';
  });
  footerContentClasses = computed(() => {
    return 'flex-auto w-full p-4 pt-0 text-center';
  });
  footerContentInnerClasses = computed(() => {
    return '';
  });
  footerTitleClasses = computed(() => {
    const baseClasses = 'mb-0';
    return this.theme === 'transparent'
      ? `${baseClasses} text-white`
      : `${baseClasses} text-slate-700 dark:text-white`;
  });
  footerDescriptionClasses = computed(() => {
    const baseClasses = 'mb-0 text-xs font-semibold leading-tight';
    return this.theme === 'transparent'
      ? `${baseClasses} text-white`
      : `${baseClasses} text-slate-700 dark:text-white dark:opacity-60`;
  });
  footerButtonClasses = computed(() => (customClasses?: string) => {
    if (customClasses) {
      return customClasses;
    }
    // Default classes according to theme
    const baseClasses =
      'inline-block w-full px-8 py-2 mb-4 text-xs font-bold leading-normal text-center capitalize transition-all ease-in rounded-lg shadow-md bg-150 hover:shadow-xs hover:-translate-y-px';
    return this.theme === 'transparent'
      ? `${baseClasses} text-white bg-white/20 hover:bg-white/30`
      : `${baseClasses} text-white bg-slate-700 hover:bg-slate-800`;
  });
  primaryLinkNoCaretClasses = computed(() => {
    const baseClasses =
      'ease-in-out text-sm leading-default py-2.7 my-0 mx-2 flex items-center whitespace-nowrap px-4 shadow-none transition-all';
    if (this.theme === 'transparent') {
      return `${baseClasses} font-medium text-white`;
    } else {
      return `${baseClasses} font-medium text-slate-500 dark:text-white dark:opacity-80`;
    }
  });
  // Component methods
  toggleSection(sectionIndex: number): void {
    const wasExpanded = this.data.sections[sectionIndex].isExpanded;
    this.data.sections.forEach((section, index) => {
      section.isActive = index === sectionIndex;
      section.isExpanded = index === sectionIndex ? !wasExpanded : false;
      if (section.items) {
        section.items.forEach((item) => {
          item.isActive = false;
          item.isExpanded = false;
          if (item.children) {
            item.children.forEach((child) => (child.isActive = false));
          }
        });
      }
    });
  }
  toggleSubItem(sectionIndex: number, item: SidebarMenuItem): void {
    item.isExpanded = !item.isExpanded;
  }
  trackByItem(index: number, item: SidebarMenuItem): string {
    return item.title + item.route;
  }
  trackBySection(index: number, section: SidebarSection): string {
    return section.title;
  }
  markActiveElement(
    sectionIndex?: number,
    itemIndex?: number,
    childIndex?: number
  ): void {
    // Remove all previous active classes
    const sidebar = document.getElementById('sidenav-main');
    if (sidebar) {
      const previousActive = sidebar.querySelectorAll(
        '.bg-blue-500\\/30, .bg-gray-500\\/30, .bg-cyan-500\\/30, .bg-emerald-500\\/30, .bg-orange-500\\/30, .bg-red-500\\/30'
      );
      previousActive.forEach((element) => {
        element.classList.remove(
          'bg-blue-500/30',
          'bg-gray-500/30',
          'bg-cyan-500/30',
          'bg-emerald-500/30',
          'bg-orange-500/30',
          'bg-red-500/30'
        );
      });
    }
    // Mark section as active if specified
    if (sectionIndex !== undefined) {
      this.data.sections.forEach((section, index) => {
        section.isActive = index === sectionIndex;
        section.isExpanded = index === sectionIndex;
        if (section.items) {
          section.items.forEach((item) => {
            item.isActive = false;
            item.isExpanded = false;
            if (item.children) {
              item.children.forEach((child) => (child.isActive = false));
            }
          });
        }
      });

      if (itemIndex !== undefined && this.data.sections[sectionIndex].items) {
        const selectedItem = this.data.sections[sectionIndex].items[itemIndex];
        selectedItem.isActive = true;

        if (childIndex !== undefined && selectedItem.children) {
          selectedItem.isExpanded = true;
          selectedItem.children[childIndex].isActive = true;
        }
      }
    }
  }

  displayLabel(label: string): string {
    const translationKey = this.sidebarTranslationKeys[label];

    if (!translationKey) {
      return label;
    }

    const translated = this.translocoService.translate(translationKey);

    // If Transloco fails to find a translation (returns the key), return the English label
    if (translated === translationKey) {
      return label;
    }
    return translated;
  }

  closeSidebar(): void {
    const sidenavTrigger = document.querySelector('[sidenav-trigger]') as HTMLElement;
    if (sidenavTrigger && sidenavTrigger.click) {
      sidenavTrigger.click();
    }
  }
}
