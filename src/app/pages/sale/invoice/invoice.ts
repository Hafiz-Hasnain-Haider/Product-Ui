import {
  Component,
  HostListener,
} from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { UserService } from '../../../core/services/user.service';
import { CommonApiService } from '../../../services/common-api.data.service';
import { NotificationsDataService } from '../../../services/notifications-data.service';
import { SalePayload } from '../../../services/common-api.data.service';
import { Tooltip } from "../../../shared/tooltip/tooltip";
import { AppInputComponent } from '../../../shared/app-input/app-input.component';
import { InputSelectComponent } from '../../../shared/input-select/input-select.component';
import { TranslocoPipe } from '@ngneat/transloco';
import { AgGridAngular } from 'ag-grid-angular';
import { ColDef } from 'ag-grid-community';

interface SaleItem {
  id?: string;
  activePriceId: number;
  productDisplayName: string;
  otherLangName: string;
  productId: string | number;
  batchNumber: string;
  quantity: number;
  unitSellingRate: number;
  discountAmount: number;
  taxAmount: number;
  productName: string;
  addedDate: Date;
  stock: number;
  totalAmount: number;
  unitName: string;
  uomQuantity: number;
}

interface Product {
  id: string;
  productId: string | number;
  productDisplayName: string;
  otherLangName?: string;
  productName: string;
  barcode: string;
  batchNumber: string;
  stock: number;
  unitsellingPrice: number;
  unitName: string;
  uomQuantity: number;
  imageUrl?: string;
}

@Component({
  selector: 'app-invoice',
  imports: [CommonModule, Tooltip, TranslocoPipe, FormsModule, ReactiveFormsModule, AgGridAngular, AppInputComponent, InputSelectComponent],
  providers: [DatePipe],
  standalone: true,
  templateUrl: './invoice.html',
  styleUrl: './invoice.css',
})
export class Invoice {
  mdForm!: FormGroup;
  saleUpdateVm!: FormGroup;
  productsData: Product[] = [];
  saledItemDetails: SaleItem[] = [];
  tempSaleItems: SaleItem[] = [];
  username: string = '';
  saleId: string = '';
  selectedQty: number = 1;
  selectedProductId: any = null;
  discountPercentage: number = 0;
  scannedBarcode: string = '';
  imageBasePath: string = 'https://posapi.piytech.com:82/';
  activeTab: string = 'add';
  allSalesData: any[] = [];
  colDefs: ColDef[] = [];
  allSalesColDefs: ColDef[] = [];

  constructor(
    private datepipe: DatePipe,
    private service: UserService,
    private http: HttpClient,
    private fb: FormBuilder,
    private router: Router,
    private actRoute: ActivatedRoute,
    private notification: NotificationsDataService,
    private commonApiService: CommonApiService
  ) { }

  get fc(): any {
    return this.mdForm.controls;
  }

  public ngOnInit(): void {
    this.initForm();
    this.getproducts();
    this.loadAllSales();
    this.username = this.service.userDetail?.['fullName'] || '';
    this.initColDefs();
    this.initAllSalesColDefs();
  }

  private initColDefs(): void {
    this.colDefs = [
      { field: 'productDisplayName', headerName: 'Product', flex: 2 },
      { field: 'quantity', headerName: 'Quantity', flex: 1, type: 'numericColumn' },
      { field: 'unitSellingRate', headerName: 'Price', flex: 1, type: 'numericColumn' },
      { field: 'totalAmount', headerName: 'Total', flex: 1, type: 'numericColumn' },
      {
        headerName: 'Action',
        flex: 0.5,
        cellRenderer: (params: any) => `
          <button data-action="remove" class="w-8 h-8 rounded-lg bg-red-50 border border-red-200 text-red-500 flex items-center justify-center transition-all duration-200 hover:bg-red-100 hover:scale-105" title="Remove">
            <i class="fas fa-trash text-sm"></i>
          </button>
        `,
        onCellClicked: (params: any) => {
          if (params.event.target.dataset.action === 'remove') {
            this.removeItem(params.data);
          }
        }
      }
    ];
  }

  private initAllSalesColDefs(): void {
    this.allSalesColDefs = [
      { field: 'saleDate', headerName: 'Date', flex: 1 },
      { field: 'customer', headerName: 'Customer', flex: 1 },
      { field: 'netTotal', headerName: 'Total', flex: 1, type: 'numericColumn' },
      { field: 'saleItems', headerName: 'Items', flex: 1, valueGetter: (params: any) => params.data.saleItems?.length || 0 },
      {
        headerName: 'Action',
        flex: 1,
        cellRenderer: () => `
          <div class="edit-btn-wrapper" style="display:flex; gap:6px; justify-content:right; align-items:center;">
            <button data-action="edit" class="edit-btn w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center transition-all duration-200 hover:bg-blue-100 hover:scale-105" title="Edit">
              <i class="fas fa-pencil-alt text-sm"></i>
            </button>
            <button data-action="delete" class="delete-btn w-8 h-8 rounded-lg bg-red-50 border border-red-200 text-red-500 flex items-center justify-center transition-all duration-200 hover:bg-red-100 hover:scale-105" title="Delete">
              <i class="fas fa-trash text-sm"></i>
            </button>
          </div>
        `,
        onCellClicked: (params: any) => {
          if (params.event.target.dataset.action === 'edit') {
            this.editSale(params.data);
          } else if (params.event.target.dataset.action === 'delete') {
            this.deleteSale(params.data);
          }
        }
      }
    ];
  }

  public showAddSaleTab(): void {
    this.activeTab = 'add';
  }

  public showAllSalesTab(): void {
    this.activeTab = 'all';
    this.loadAllSales();
  }

  public loadAllSales(): void {
    this.commonApiService.getAllSales().subscribe((response: any) => {
      if (response.isSuccess && response.value) {
        this.allSalesData = response.value.map((sale: any) => ({
          ...sale,
          customer: sale.customerName, // map backend field to frontend expected field
          netTotal: sale.grandTotal     // map backend field to frontend expected field
        }));
      } else {
        this.allSalesData = [];
      }
    });
  }

  public removeItem(item: SaleItem): void {
    this.saledItemDetails = this.saledItemDetails.filter(x => x.id !== item.id);
    this.summary();
  }

  public editSale(sale: any): void {
    this.saleId = sale.id;
    this.mdForm.patchValue(sale);
    this.saledItemDetails = sale.saleItems || [];
    this.summary();
    this.showAddSaleTab();
  }

  public deleteSale(sale: any): void {
    if (confirm('Are you sure you want to delete this sale?')) {
      this.commonApiService.deleteSale(sale.id).subscribe({
        next: () => {
          this.notification.showSuccess('Sale deleted successfully');
          this.loadAllSales();
        },
        error: () => this.notification.showError('Failed to delete sale')
      });
    }
  }

  public initForm(): void {
    this.mdForm = this.fb.group({
      saleDate: this.datepipe.transform(new Date(), 'yyyy-MM-dd'),
      customer: [''],
      remarks: [''],
      salesTax: 0,
      totalDiscountAmount: 0,
      netTotal: 0,
      subTotal: 0,
      saleItems: [],
    });
  }


  public getproducts(): void {
    this.commonApiService.getAllProducts().subscribe((response: any) => {
      if (response.isSuccess && response.value) {
        const products = response.value;
        this.productsData = products.map((p: any) => ({
          id: p.id || '',
          productId: p.id || '',
          productDisplayName: p.productName || '',
          otherLangName: p.otherLangName || '',
          productName: p.productName || '',
          barcode: p.barcode || '',
          batchNumber: '',
          stock: p.stock || 0,
          unitsellingPrice: p.price || 0,
          unitName: p.unitName || '',
          uomQuantity: 1,
          imageUrl: p.imageUrl || ''
        }));
      }
    });
  }

  public addToList(p: Product): void {
    if (!p) return;
    const exists = this.saledItemDetails.some(x => x.id === p.id);
    if (exists) {
      this.notification.showError('Already exists');
      return;
    }
    const item: SaleItem = {
      id: p.id,
      activePriceId: 0,
      productDisplayName: p.productDisplayName,
      otherLangName: p.otherLangName ?? '',
      productId: p.productId,
      batchNumber: p.batchNumber,
      quantity: this.selectedQty,
      unitSellingRate: p.unitsellingPrice,
      discountAmount: 0,
      taxAmount: 0,
      productName: p.productName,
      addedDate: new Date(),
      stock: p.stock,
      totalAmount: p.unitsellingPrice * this.selectedQty,
      unitName: p.unitName,
      uomQuantity: p.uomQuantity,
    };
    this.saledItemDetails = [...this.saledItemDetails, item];
    this.selectedProductId = null;
    this.summary();
  }

  public onProductSelect(productId: any): void {
    this.selectedProductId = productId;
  }

  public enterFromQty(productId: any): void {
    console.log('enterFromQty', productId, this.productsData);
    if (!productId) return;
    const product = this.productsData.find(p => p.id === productId.id);
    console.log('product', product);
    if (product) {
      this.addToList(product);
    }
  }

  public summary(): void {
    const subTotal = this.saledItemDetails.reduce((p, c) => p + c.totalAmount, 0);
    this.fc['subTotal'].setValue(subTotal);
    const discount = this.fc['totalDiscountAmount'].value || 0;
    const tax = this.fc['salesTax'].value || 0;
    this.fc['netTotal'].setValue(subTotal - discount + tax);
  }

  public calculatePercent(): void {
    const subTotal = this.fc['subTotal'].value || 0;
    const discountAmount = this.fc['totalDiscountAmount'].value || 0;
    if (subTotal > 0) {
      this.discountPercentage = (discountAmount / subTotal) * 100;
    } else {
      this.discountPercentage = 0;
    }
    this.summary();
  }

  @HostListener('document:keydown', ['$event'])
  public handleBarcodeScan(event: KeyboardEvent): void {
    if (event.key.length === 1) {
      this.scannedBarcode += event.key;
    }
    if (event.key === 'Enter') {
      this.processBarcode(this.scannedBarcode);
      this.scannedBarcode = '';
    }
  }

  public processBarcode(barcode: string): void {
    const product = this.productsData.find(p => p.barcode === barcode);
    if (!product) {
      this.notification.showError('Not found');
      return;
    }
    this.addToList(product);
  }

  public saveSale(event: Event): void {
    const formValue = this.mdForm.value;

    const payload: SalePayload = {
      id: this.saleId || undefined,
      saleDate: formValue.saleDate,
      customerName: formValue.customer || 'Guest',
      note: formValue.remarks || '',
      total: Number(formValue.subTotal) || 0,
      discount: Number(formValue.totalDiscountAmount) || 0,
      tax: Number(formValue.salesTax) || 0,
      grandTotal: Number(formValue.netTotal) || 0,
      items: this.saledItemDetails.map(item => ({
        productId: item.productId.toString(),
        quantity: Number(item.quantity) || 0,
        price: Number(item.unitSellingRate) || 0
      }))
    };

    const request = this.saleId
      ? this.commonApiService.editSale(payload)
      : this.commonApiService.saveSale(payload);

    request.subscribe({
      next: (res: any) => {
        this.notification.showSuccess(this.saleId ? 'Sale updated successfully' : 'Sale created successfully');
        this.reloadForm(event);
        this.saleId = '';
        this.loadAllSales();
      },
      error: () => this.notification.showError('Operation failed')
    });
  }

  public renderToproduct(): void {
    this.router.navigate(['/inventory/product']);
  }

  public printInvoice(): void {
    window.print();
  }

  public reloadForm(event: Event): void {
    event.preventDefault();
    this.initForm();
    this.saledItemDetails = [];
    this.tempSaleItems = [];
  }
}