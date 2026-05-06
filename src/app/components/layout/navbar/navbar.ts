import {
  Component,
  OnInit,
  AfterViewInit,
  ElementRef,
  Renderer2,
  OnDestroy,
  ChangeDetectorRef,
  Input,
  HostListener,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { NavigationEnd, Router } from '@angular/router';
import { UserService } from '../../../core/services/user.service';
import { TranslocoService } from '@ngneat/transloco';
// Declare JS script functions for TypeScript compatibility
declare function navbarFixed(element: HTMLElement): void;
declare function sidenavBurger(element: HTMLElement): void;
export interface NavbarNotification {
  avatarUrl?: string;
  iconSvg?: string;
  title: string;
  description: string;
  time: string;
}
export interface NavbarData {
  breadcrumbIcon: string;
  breadcrumbTitle: string;
  breadcrumbSection: string;
  searchPlaceholder: string;
  signInText: string;
  signInIcon: string;
  configIcon: string;
  bellIcon: string;
  notifications: NavbarNotification[];
}
@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.html',
  standalone: true,
  imports: [CommonModule],
})
export class NavbarComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input({ required: true }) data!: NavbarData;
  @Input() mode: 'default' | 'vr' = 'default';
  @Input() navClasses: string = '';
  private routerSubscription!: Subscription;
  private navbarFixedListener: (event: Event) => void;
  private documentClickListener: (event: Event) => void;
  private readonly navbarTranslations: Record<string, string> = {
    Inventory: 'انوینٹری',
    Sale: 'فروخت',
    Sales: 'فروخت',
    Product: 'پروڈکٹ',
    Barcode: 'بارکوڈ',
    'Barcode Print': 'بارکوڈ پرنٹ',
    Category: 'زمرہ',
    'Item Categories': 'آئٹم کیٹیگریز',
    'Price Groups': 'پرائس گروپس',
    'Item Price Groups': 'آئٹم پرائس گروپس',
    'All Sales': 'تمام فروخت',
    'New Sale': 'نئی فروخت',
    'Edit Sale': 'فروخت میں ترمیم',
    'Sales Return': 'فروخت واپسی',
    'New Sale Return': 'نئی فروخت واپسی',
    'Ledger': 'لیجر',
    Reports: 'رپورٹس',
    'Stock Report': 'اسٹاک رپورٹ',
    'Sales Report': 'سیلز رپورٹ',
  };
  private readonly navbarTranslationKeys: Record<string, string> = {
    Inventory: 'header.inventory',
    Sale: 'header.sale',
    Sales: 'header.sales',
    Product: 'header.product',
    Barcode: 'header.barcode',
    'Barcode Print': 'header.barcodePrint',
    Category: 'header.category',
    'Item Categories': 'header.itemCategories',
    'Price Groups': 'header.priceGroups',
    'Item Price Groups': 'header.itemPriceGroups',
    Customers: 'header.customers',
    'Add Customer': 'header.addCustomer',
    'All Customers': 'header.allCustomers',
    'All Sales': 'header.allSales',
    'New Sale': 'header.newSale',
    'Edit Sale': 'header.editSale',
    'Sales Return': 'header.salesReturn',
    'New Sale Return': 'header.newSaleReturn',
    'Ledger': 'header.ledger',
    Reports: 'header.reports',
    'Stock Report': 'header.stockReport',
    'Sales Report': 'header.salesReport',
  };
  public isDropdownOpen: boolean = false;
  activeLang: string;
  dropdownOpen: boolean = false;
  constructor(
    private elementRef: ElementRef,
    private renderer: Renderer2,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private userService: UserService,
    private translocoService: TranslocoService
  ) {
    // Create reference to the navbar fixed listener for proper cleanup
    this.navbarFixedListener = (event: Event) => {
      const customEvent = event as CustomEvent;
      this.handleNavbarFixedChange(customEvent.detail.isFixed);
    };
    // Listener for closing sidebar on mobile when clicking outside
    this.documentClickListener = (event: Event) => {
      this.handleDocumentClick(event as MouseEvent);
    };

    const savedLang = localStorage.getItem('lang') || 'en';
    this.activeLang = savedLang;
    this.translocoService.setActiveLang(savedLang);
    document.dir = 'ltr';
  }

  username: string = '';
  ngOnInit(): void {
    const savedLang = localStorage.getItem('lang') || 'en';
    this.translocoService.setActiveLang(savedLang);
    document.dir = 'ltr';

    // Subscribe to router events to handle navigation changes
    this.routerSubscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        // Close dropdown when navigating to a new route
        this.closeDropdown();
        // Close mobile sidenav when navigating
        this.closeSidenavOnMobile();
      }
    });
    // Listen for navbar fixed state changes
    document.addEventListener('navbarFixedChange', this.navbarFixedListener);
    // Add document click listener for closing dropdown
    document.addEventListener('click', this.documentClickListener);
    this.userService.user$.subscribe((user) => {
      if (user) {
        this.username = user.fullName; // Adjust based on actual user object structure
      }
    });
    // Automatically make sidenav mini by default
    //setTimeout(() => this.makeSidenavMiniByDefault(), 0);
  }

  toggle() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  changeLang(lang: string) {
    this.activeLang = lang;
    this.translocoService.setActiveLang(lang);
    localStorage.setItem('lang', lang);
    document.dir = 'ltr';
    this.dropdownOpen = false;
  }

  private isRtl(): boolean {
    return document.dir === 'rtl';
  }

  displayNavbarLabel(label: string): string {
    const translationKey = this.navbarTranslationKeys[label];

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

  makeSidenavMiniByDefault(): void {
    const sidenav = document.getElementById('sidenav-main') as HTMLElement;
    const main = document.querySelector('main') as HTMLElement;
    if (!sidenav || !main) return;
    const isCurrentlyMini = sidenav.getAttribute('mini') === 'true';
    if (isCurrentlyMini) {
      // Switch to normal mode
      this.applySidenavNormal(sidenav, main);
    } else {
      // Switch to mini mode
      this.applySidenavMini(sidenav, main);
    }
    // Dispatch custom event to inform configurator
    const customEvent = new CustomEvent('sidenavMiniChange', {
      detail: { isMini: !isCurrentlyMini },
    });
    document.dispatchEvent(customEvent);
  }
  ngAfterViewInit(): void {
    this.initializeScripts();
    this.cdr.detectChanges();
    setTimeout(() => this.makeSidenavMiniByDefault(), 0);
  }
  ngOnDestroy(): void {
    // Clean up router subscription
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
    // Remove event listeners
    document.removeEventListener('navbarFixedChange', this.navbarFixedListener);
    document.removeEventListener('click', this.documentClickListener);
    // Clean up sidebar hover listeners
    this.cleanupSidebar();
  }
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const dropdownTrigger =
      this.elementRef.nativeElement.querySelector('a[aria-expanded]');
    const dropdownMenu = this.elementRef.nativeElement.querySelector('ul');
    if (dropdownTrigger && dropdownMenu && this.isDropdownOpen) {
      const target = event.target as HTMLElement;
      if (!dropdownMenu.contains(target) && !dropdownTrigger.contains(target)) {
        this.closeDropdown();
      }
    }
  }
  toggleDropdown(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDropdownOpen = !this.isDropdownOpen;
  }
  private closeDropdown(): void {
    this.isDropdownOpen = false;
  }
  private cleanupSidebar(): void {
    const sidenav = document.getElementById('sidenav-main') as HTMLElement;
    const main = document.querySelector('main') as HTMLElement;
    if (!sidenav) return;
    // If sidebar is in mini mode, restore to normal
    if (sidenav.getAttribute('mini') === 'true') {
      this.applySidenavNormal(sidenav, main);
    }
    // Remove any hover event listeners we added
    this.removeSidebarHoverListeners(sidenav);
    // Clean up any temporary state
    sidenav.removeAttribute('mini');
    sidenav.removeAttribute('data-mini-modified');
    // Restore base sidebar classes if necessary
    sidenav.classList.remove('max-w-24', 'overflow-hidden');
    sidenav.classList.add('max-w-64', 'overflow-y-auto');
    // Restore main content to normal position
    //if (main) {
    // main.classList.remove('xl:ml-30');
    // main.classList.add('xl:ml-68');
    // }
  }
  private initializeScripts(): void {
    const navbarElement =
      this.elementRef.nativeElement.querySelector('[navbar-main]');
    const sidenavTrigger =
      this.elementRef.nativeElement.querySelector('[sidenav-trigger]');
    if (navbarElement) {
      // For VR mode, apply fixed styles immediately
      if (this.mode === 'vr') {
        navbarElement.classList.add('bg-blue-500');
        // No need for sticky logic if it's always styled this way in VR
        return;
      }
      // Initialize sticky navbar logic
      if (typeof navbarFixed === 'function') {
        navbarFixed(navbarElement);
      }
    }
    if (sidenavTrigger) {
      // Initialize hamburger menu
      if (typeof sidenavBurger === 'function') {
        sidenavBurger(sidenavTrigger);
      }
    }
    // Note: Dropdown functionality is now handled directly in Angular methods
    // No need to initialize external dropdown JavaScript
  }
  private closeSidenavOnMobile(): void {
    const sidenav = document.getElementById('sidenav-main');
    const sidenavBurgerElement = document.querySelector('[sidenav-trigger]');
    if (window.innerWidth < 1200 && sidenav && sidenavBurgerElement) {
      sidenav.style.transform = '';
      sidenav.classList.remove('translate-x-0', '-translate-x-full', 'translate-x-full');
      // The sidebar now has dynamic classes, so we don't need to add them here
      // The computed property in sidebar.ts will handle the correct initial state
    }
  }
  private handleNavbarFixedChange(isFixed: boolean): void {
    const navbarElement =
      this.elementRef.nativeElement.querySelector('[navbar-main]');
    if (!navbarElement || this.mode === 'vr') return;
    // Handle navbar fixed state
    if (isFixed) {
      this.applyFixedNavbarStyles(navbarElement);
    } else {
      this.removeFixedNavbarStyles(navbarElement);
    }
  }
  private applyFixedNavbarStyles(navbar: HTMLElement): void {
    // Get all elements that change color
    const whiteElements = navbar.querySelectorAll('.text-white');
    const whiteBgElements = navbar.querySelectorAll(
      "a[aria-expanded='false'] i.bg-white"
    );
    const whiteBeforeElements = navbar.querySelectorAll('.before\\:text-white');
    // Apply fixed navbar styles (similar to sticky)
    navbar.classList.add(
      'sticky',
      'top-[1%]',
      'backdrop-saturate-200',
      'dark:bg-slate-850/80',
      'dark:shadow-dark-blur',
      'backdrop-blur-2xl',
      'bg-white/80',
      'shadow-blur',
      'z-110'
    );
    // Change text colors for light background
    whiteElements.forEach((element) => {
      element.classList.remove('text-white');
      element.classList.add('dark:text-white', 'text-slate-700');
    });
    whiteBgElements.forEach((element) => {
      element.classList.remove('bg-white');
      element.classList.add('dark:bg-white', 'bg-slate-500');
    });
    whiteBeforeElements.forEach((element) => {
      element.classList.add('dark:before:text-white', 'before:text-slate-700');
      element.classList.remove('before:text-white');
    });
    // Disable scroll listener when in fixed mode
    navbar.setAttribute('navbar-scroll', 'false');
  }
  private removeFixedNavbarStyles(navbar: HTMLElement): void {
    // Get all elements that change color
    const whiteElements = navbar.querySelectorAll(
      '.text-slate-700, .dark\\:text-white'
    );
    const whiteBgElements = navbar.querySelectorAll(
      "a[aria-expanded='false'] i.bg-slate-500, a[aria-expanded='false'] i.dark\\:bg-white"
    );
    const whiteBeforeElements = navbar.querySelectorAll(
      '.before\\:text-slate-700, .dark\\:before\\:text-white'
    );
    // Remove fixed navbar styles
    navbar.classList.remove(
      'sticky',
      'top-[1%]',
      'backdrop-saturate-200',
      'dark:bg-slate-850/80',
      'dark:shadow-dark-blur',
      'backdrop-blur-2xl',
      'bg-white/80',
      'shadow-blur',
      'z-110'
    );
    // Restore original colors
    whiteElements.forEach((element) => {
      element.classList.add('text-white');
      element.classList.remove('dark:text-white', 'text-slate-700');
    });
    whiteBgElements.forEach((element) => {
      element.classList.add('bg-white');
      element.classList.remove('dark:bg-white', 'bg-slate-500');
    });
    whiteBeforeElements.forEach((element) => {
      element.classList.remove(
        'dark:before:text-white',
        'before:text-slate-700'
      );
      element.classList.add('before:text-white');
    });
    // Reactivate scroll listener if not in fixed mode
    navbar.setAttribute('navbar-scroll', 'true');
  }
  toggleConfigurator(event: MouseEvent): void {
    event.preventDefault();
    // Emit custom DOM event to open/close the configurator
    const customEvent = new CustomEvent('toggleConfigurator');
    document.dispatchEvent(customEvent);
  }
  toggleSidenavMini(event: MouseEvent): void {
    event.preventDefault();
    const sidenav = document.getElementById('sidenav-main') as HTMLElement;
    const main = document.querySelector('main') as HTMLElement;
    if (!sidenav || !main) return;
    const isCurrentlyMini = sidenav.getAttribute('mini') === 'true';
    if (isCurrentlyMini) {
      // Switch to normal mode
      this.applySidenavNormal(sidenav, main);
    } else {
      // Switch to mini mode
      this.applySidenavMini(sidenav, main);
    }
    // Dispatch custom event to inform configurator
    const customEvent = new CustomEvent('sidenavMiniChange', {
      detail: { isMini: !isCurrentlyMini },
    });
    document.dispatchEvent(customEvent);
  }
  toggleSidenavMobile(event: MouseEvent): void {
    event.preventDefault();
    const sidenav = document.querySelector('aside') as HTMLElement;
    const trigger = event.currentTarget as HTMLElement;
    if (!sidenav) return;
    const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
    const hiddenClass = this.isRtl() ? 'translate-x-full' : '-translate-x-full';
    if (isExpanded) {
      // Hide sidebar
      trigger.setAttribute('aria-expanded', 'false');
      sidenav.classList.remove('translate-x-0', 'shadow-xl', '-translate-x-full', 'translate-x-full');
      sidenav.classList.add(hiddenClass);
      this.animateBurgerIcon(trigger, false);
    } else {
      // Show sidebar
      trigger.setAttribute('aria-expanded', 'true');
      sidenav.classList.add('translate-x-0', 'shadow-xl');
      sidenav.classList.remove('-translate-x-full', 'translate-x-full');
      this.animateBurgerIcon(trigger, true);
    }
  }
  private applySidenavMini(sidenav: HTMLElement, main: HTMLElement): void {
    // Activate mini sidebar (using the same logic as the configurator)
    sidenav.classList.add('max-w-24', 'overflow-hidden');
    sidenav.classList.remove('max-w-64', 'overflow-y-auto');
    sidenav.setAttribute('mini', 'true');
    // Adjust main content
    if (main) {
      main.classList.add('xl:ml-30');
      main.classList.remove('xl:ml-68');
    }
    // Hide sidebar footer (sidenav-card)
    const sidenavCard = sidenav.querySelector('[sidenav-card]');
    if (sidenavCard) {
      (sidenavCard as HTMLElement).classList.add('hidden');
    }
    // Get elements using specific selectors like the configurator
    const allAnchors = sidenav.querySelectorAll(
      'a[collapse_trigger="primary"]'
    );
    const ulWithMl6 = sidenav.querySelectorAll('ul.ml-6');
    const allNormalSpans = sidenav.querySelectorAll('span:not(.w-0)');
    const allMiniSpans = sidenav.querySelectorAll('span.w-0');
    // Apply changes for mini mode
    allAnchors.forEach((anchor) => {
      (anchor as HTMLElement).classList.remove("after:content-['\\f107']");
    });
    ulWithMl6.forEach((ul) => {
      (ul as HTMLElement).classList.remove('ml-6');
      (ul as HTMLElement).classList.add('ml-0');
    });
    allNormalSpans.forEach((span) => {
      (span as HTMLElement).classList.add('opacity-0', 'max-w-0');
      (span as HTMLElement).classList.remove('opacity-100');
      if (
        span.previousElementSibling &&
        span.previousElementSibling.tagName.toLowerCase() === 'span'
      ) {
        const parent = span.parentElement;
        if (parent) {
          // Mark element as modified for precise restoration
          parent.setAttribute('data-mini-modified', 'true');
          parent.classList.add('before:content-[none]', 'ml-2');
          parent.classList.remove("before:content-['']", 'ml-5.4');
        }
      }
    });
    allMiniSpans.forEach((span) => {
      (span as HTMLElement).classList.remove('opacity-0');
      (span as HTMLElement).classList.add('ml-0.75', 'min-w-7', 'opacity-100');
    });
    // Add event listeners for hover
    this.addSidebarHoverListeners(sidenav);
    // Animate mini burger button
    this.animateMiniBurger(false);
  }
  private applySidenavNormal(sidenav: HTMLElement, main: HTMLElement): void {
    // Restore normal sidebar (using the same logic as the configurator)
    sidenav.classList.remove('max-w-24', 'overflow-hidden');
    sidenav.classList.add('max-w-64', 'overflow-y-auto');
    sidenav.removeAttribute('mini');
    // Adjust main content
    if (main) {
      main.classList.remove('xl:ml-30');
      main.classList.add('xl:ml-68');
    }
    // Show sidebar footer (sidenav-card)
    const sidenavCard = sidenav.querySelector('[sidenav-card]');
    if (sidenavCard) {
      (sidenavCard as HTMLElement).classList.remove('hidden');
    }
    // Restore elements using markers
    const allAnchors = sidenav.querySelectorAll(
      'a[collapse_trigger="primary"]'
    );
    const ulWithMl0 = sidenav.querySelectorAll('ul.ml-0');
    const allNormalSpans = sidenav.querySelectorAll('span.opacity-0:not(.w-0)');
    const allMiniSpans = sidenav.querySelectorAll('span.opacity-100.w-0');
    const modifiedParents = sidenav.querySelectorAll(
      '[data-mini-modified="true"]'
    );
    allAnchors.forEach((anchor) => {
      (anchor as HTMLElement).classList.add("after:content-['\\f107']");
    });
    ulWithMl0.forEach((ul) => {
      (ul as HTMLElement).classList.remove('ml-0');
      (ul as HTMLElement).classList.add('ml-6');
    });
    allNormalSpans.forEach((span) => {
      (span as HTMLElement).classList.remove('opacity-0', 'max-w-0');
      (span as HTMLElement).classList.add('opacity-100');
    });
    allMiniSpans.forEach((span) => {
      (span as HTMLElement).classList.add('opacity-0');
      (span as HTMLElement).classList.remove(
        'ml-0.75',
        'min-w-7',
        'opacity-100'
      );
    });
    // Restore modified parent elements
    modifiedParents.forEach((parent) => {
      parent.classList.remove('before:content-[none]', 'ml-2');
      parent.classList.add("before:content-['']", 'ml-5.4');
      parent.removeAttribute('data-mini-modified');
    });
    // Remove event listeners for hover
    this.removeSidebarHoverListeners(sidenav);
    // Animate mini burger button
    this.animateMiniBurger(true);
  }
  private animateBurgerIcon(trigger: HTMLElement, isOpen: boolean): void {
    const burgerDiv = trigger.querySelector('.w-4\\.5') as HTMLElement;
    if (!burgerDiv) return;
    const topBread = burgerDiv.firstElementChild as HTMLElement;
    const bottomBread = burgerDiv.lastElementChild as HTMLElement;
    if (isOpen) {
      topBread?.classList.add('translate-x-[5px]');
      bottomBread?.classList.add('translate-x-[5px]');
    } else {
      topBread?.classList.remove('translate-x-[5px]');
      bottomBread?.classList.remove('translate-x-[5px]');
    }
  }
  private animateMiniBurger(isExpanded: boolean): void {
    const miniBurgerContainer = this.elementRef.nativeElement.querySelector(
      '[mini-sidenav-burger]'
    );
    if (!miniBurgerContainer) return;
    const miniBurger = miniBurgerContainer.querySelector(
      '.w-4\\.5'
    ) as HTMLElement;
    if (!miniBurger) return;
    const topBread = miniBurger.firstElementChild as HTMLElement;
    const bottomBread = miniBurger.lastElementChild as HTMLElement;
    if (isExpanded) {
      topBread?.classList.add('translate-x-[5px]');
      bottomBread?.classList.add('translate-x-[5px]');
    } else {
      topBread?.classList.remove('translate-x-[5px]');
      bottomBread?.classList.remove('translate-x-[5px]');
    }
  }
  private addSidebarHoverListeners(sidebar: HTMLElement): void {
    // Remove existing listeners first (to avoid duplicates)
    this.removeSidebarHoverListeners(sidebar);
    // Create functions that will be the event listeners
    const mouseEnterHandler = () => {
      if (sidebar.getAttribute('mini') === 'true') {
        this.expandSidebarTemporarily(sidebar);
      }
    };
    const mouseLeaveHandler = () => {
      if (sidebar.getAttribute('mini') === 'true') {
        this.contractSidebarTemporarily(sidebar);
      }
    };
    // Save references to the handlers for later removal
    (sidebar as any)._mouseEnterHandler = mouseEnterHandler;
    (sidebar as any)._mouseLeaveHandler = mouseLeaveHandler;
    // Add event listeners
    sidebar.addEventListener('mouseenter', mouseEnterHandler);
    sidebar.addEventListener('mouseleave', mouseLeaveHandler);
  }
  private removeSidebarHoverListeners(sidebar: HTMLElement): void {
    if ((sidebar as any)._mouseEnterHandler) {
      sidebar.removeEventListener(
        'mouseenter',
        (sidebar as any)._mouseEnterHandler
      );
      delete (sidebar as any)._mouseEnterHandler;
    }
    if ((sidebar as any)._mouseLeaveHandler) {
      sidebar.removeEventListener(
        'mouseleave',
        (sidebar as any)._mouseLeaveHandler
      );
      delete (sidebar as any)._mouseLeaveHandler;
    }
  }
  private expandSidebarTemporarily(sidebar: HTMLElement): void {
    const main = document.querySelector('main');
    // Expand sidebar
    sidebar.classList.add('max-w-64', 'overflow-y-auto');
    sidebar.classList.remove('max-w-24', 'overflow-hidden');
    // Adjust main (temporarily)
    // if (main) {
    //   main.classList.add('xl:ml-68');
    //  // main.classList.remove('xl:ml-30');
    // }
    // Show elements as normal sidebar
    const allAnchors = sidebar.querySelectorAll(
      'a[collapse_trigger="primary"]'
    );
    const ulWithMl0 = sidebar.querySelectorAll('ul.ml-0');
    const allNormalSpans = sidebar.querySelectorAll('span.opacity-0:not(.w-0)');
    const allMiniSpans = sidebar.querySelectorAll('span.opacity-100.w-0');
    const modifiedParents = sidebar.querySelectorAll(
      '[data-mini-modified="true"]'
    );
    allAnchors.forEach((anchor) => {
      (anchor as HTMLElement).classList.add("after:content-['\\f107']");
    });
    ulWithMl0.forEach((ul) => {
      (ul as HTMLElement).classList.remove('ml-0');
      (ul as HTMLElement).classList.add('ml-6');
    });
    allNormalSpans.forEach((span) => {
      (span as HTMLElement).classList.remove('opacity-0', 'max-w-0');
      (span as HTMLElement).classList.add('opacity-100');
    });
    allMiniSpans.forEach((span) => {
      (span as HTMLElement).classList.add('opacity-0');
      (span as HTMLElement).classList.remove(
        'ml-0.75',
        'min-w-7',
        'opacity-100'
      );
    });
    modifiedParents.forEach((parent) => {
      parent.classList.remove('before:content-[none]', 'ml-2');
      parent.classList.add("before:content-['']", 'ml-5.4');
    });
  }
  private contractSidebarTemporarily(sidebar: HTMLElement): void {
    const main = document.querySelector('main');
    // Contract sidebar
    sidebar.classList.add('max-w-24', 'overflow-hidden');
    sidebar.classList.remove('max-w-64', 'overflow-y-auto');
    // Adjust main (back to mini)
    // if (main) {
    //   main.classList.add('xl:ml-30');
    //   //main.classList.remove('xl:ml-68');
    // }
    // Return to mini mode
    const allAnchors = sidebar.querySelectorAll(
      'a[collapse_trigger="primary"]'
    );
    const ulWithMl6 = sidebar.querySelectorAll('ul.ml-6');
    const allNormalSpans = sidebar.querySelectorAll('span:not(.w-0)');
    const allMiniSpans = sidebar.querySelectorAll('span.w-0');
    const modifiedParents = sidebar.querySelectorAll(
      '[data-mini-modified="true"]'
    );
    allAnchors.forEach((anchor) => {
      (anchor as HTMLElement).classList.remove("after:content-['\\f107']");
    });
    ulWithMl6.forEach((ul) => {
      (ul as HTMLElement).classList.remove('ml-6');
      (ul as HTMLElement).classList.add('ml-0');
    });
    allNormalSpans.forEach((span) => {
      (span as HTMLElement).classList.add('opacity-0', 'max-w-0');
      (span as HTMLElement).classList.remove('opacity-100');
    });
    allMiniSpans.forEach((span) => {
      (span as HTMLElement).classList.remove('opacity-0');
      (span as HTMLElement).classList.add('ml-0.75', 'min-w-7', 'opacity-100');
    });
    modifiedParents.forEach((parent) => {
      parent.classList.remove("before:content-['']", 'ml-5.4');
      parent.classList.add('before:content-[none]', 'ml-2');
    });
  }
  private handleDocumentClick(event: MouseEvent): void {
    const sidenav = document.querySelector('aside');
    const mobileTrigger = document.querySelector(
      '[sidenav-trigger]'
    ) as HTMLElement;
    if (!sidenav || !mobileTrigger) return;
    // Process only if mobile sidebar is open
    if (mobileTrigger.getAttribute('aria-expanded') !== 'true') return;
    const target = event.target as HTMLElement;
    // If click was not on the sidebar or trigger, close the sidebar
    if (!sidenav.contains(target) && !mobileTrigger.contains(target)) {
      this.toggleSidenavMobile({
        preventDefault: () => { },
        currentTarget: mobileTrigger,
      } as any);
    }
  }
  signOut(): void {
    // Clear JWT token from local storage
    localStorage.removeItem('jwt_token');
    // Redirect to login page
    this.router.navigate(['/authentication/login']);
  }

  navigateToNotifications(): void {
    this.router.navigate(['/notifications']);
  }
}
