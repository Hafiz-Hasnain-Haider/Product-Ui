import { Injectable } from '@angular/core';
import { SidebarData } from '../components/layout/sidebar/sidebar';
@Injectable({ providedIn: 'root' })
export class SidebarDataService {
  private baseSidebarData: SidebarData = {
    logoUrl: './assets/img/logo-ct-dark.png',
    logoAltUrl: './assets/img/logo-ct.png',
    logoText: 'EST Software',
    showFooter: true,
    sections: [
      {
        title: 'Inventory',
        icon: 'ni ni-archive-2',
        iconColor: 'text-emerald-500',
        isExpanded: false,
        items: [
          {
            title: 'Category',
            route: '/inventory/category',
            miniText: 'C',
            icon: '',
          },
          {
            title: 'Product',
            route: '/inventory/product',
            miniText: 'P',
            icon: '',
          },
        ],
      },
      {
        title: 'Sale',
        icon: 'ni ni-cart',
        iconColor: 'text-emerald-500',
        isExpanded: false,
        items: [
          {
            title: 'New Sale',
            route: '/sale/saleadd',
            miniText: 'N',
            icon: '',
          },
        ],
      }
    ],
    footer: {},
  };
  getDefaultSidebar(): SidebarData {
    return this.baseSidebarData;
  }
  getSidebarWithoutFooter(): SidebarData {
    return { ...this.baseSidebarData, showFooter: false };
  }
}
