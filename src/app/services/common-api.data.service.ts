import { HttpClient } from '@angular/common/http';
import { SidebarDataService } from './sidebar-data.service';
import { Injectable } from '@angular/core';
import { catchError, map, Observable, of } from 'rxjs';
import Swal from 'sweetalert2';
import { environment } from '../../environment';

export interface ResponseDto<T> {
  isSuccess: boolean;
  value?: T;
  errors?: any;
}

export interface CategoryPayload {
  id?: string;
  categoryName: string;
  description?: string;
  isActive: boolean;
}

export interface ProductPayload {
  id?: string;
  productName: string;
  categoryId: string;
  price: number;
  stock: number;
  categoryName?: string;
  createdDate?: string;
}

export interface SaleItem {
  productId: string;
  quantity: number;
  price: number;
}

export interface SalePayload {
  id?: string;
  saleDate: string;
  customerName: string;
  note: string;
  total: number;
  discount: number;
  tax: number;
  grandTotal: number;
  items: SaleItem[];
}

@Injectable({
  providedIn: 'root',
})
export class CommonApiService {
  // Temporary storage for mock data
  private tempCategories: CategoryPayload[] = [];
  private tempProducts: ProductPayload[] = [];
  private tempSales: any[] = [];
  constructor(
    private http: HttpClient,
    private sidebarDataService: SidebarDataService
  ) { }

  // ==================== CATEGORY CRUD ====================
  getAllCategories(): Observable<ResponseDto<CategoryPayload[]>> {
    return this.http.post<ResponseDto<CategoryPayload[]>>(`${environment.apiUrl}Inventory/get-all-categories`, {})
      .pipe(
        catchError(error => {
          console.error('Error fetching categories:', error);
          throw error;
        })
      );
  }

  saveCategory(category: CategoryPayload): Observable<any> {
    // Remove id for create operation and send only required fields
    const { id, ...categoryData } = category;

    return this.http.post(`${environment.apiUrl}Inventory/create-category`, categoryData)
      .pipe(
        catchError(error => {
          console.error('Error creating category:', error);
          throw error;
        })
      );
  }

  editCategory(category: CategoryPayload): Observable<any> {
    return this.http.post(`${environment.apiUrl}Inventory/update-category`, category)
      .pipe(
        catchError(error => {
          console.error('Error updating category:', error);
          throw error;
        })
      );
  }

  deleteCategory(id: string): Observable<any> {
    return this.http.post(`${environment.apiUrl}Inventory/delete-category`, { id })
      .pipe(
        catchError(error => {
          console.error('Error deleting category:', error);
          throw error;
        })
      );
  }

  // ==================== PRODUCT CRUD ====================
  getAllProducts(payload?: any): Observable<ResponseDto<ProductPayload[]>> {
    return this.http.post<ResponseDto<ProductPayload[]>>(`${environment.apiUrl}Inventory/get-all-product`, payload || {})
      .pipe(
        catchError(error => {
          console.error('Error fetching products:', error);
          throw error;
        })
      );
  }

  saveProduct(product: ProductPayload): Observable<any> {
    const { id, ...productData } = product;
    return this.http.post(`${environment.apiUrl}Inventory/create-product`, productData)
      .pipe(
        catchError(error => {
          console.error('Error creating product:', error);
          throw error;
        })
      );
  }

  editProduct(product: ProductPayload): Observable<any> {
    return this.http.post(`${environment.apiUrl}Inventory/update-product`, product)
      .pipe(
        catchError(error => {
          console.error('Error updating product:', error);
          throw error;
        })
      );
  }

  deleteProduct(id: string): Observable<any> {
    return this.http.post(`${environment.apiUrl}Inventory/delete-product`, { id })
      .pipe(
        catchError(error => {
          console.error('Error deleting product:', error);
          throw error;
        })
      );
  }

  // ==================== SALE CRUD ====================
  getAllSales(): Observable<ResponseDto<SalePayload[]>> {
    return this.http.post<ResponseDto<SalePayload[]>>(`${environment.apiUrl}Sale/get-all-sales`, {})
      .pipe(
        catchError(error => {
          console.error('Error fetching sales:', error);
          throw error;
        })
      );
  }

  saveSale(sale: SalePayload): Observable<any> {
    const { id, ...saleData } = sale;
    return this.http.post(`${environment.apiUrl}Sale/create-sale`, saleData)
      .pipe(
        catchError(error => {
          console.error('Error creating sale:', error);
          throw error;
        })
      );
  }

  editSale(sale: SalePayload): Observable<any> {
    return this.http.post(`${environment.apiUrl}Sale/update-sale?id=${sale.id}`, sale)
      .pipe(
        catchError(error => {
          console.error('Error updating sale:', error);
          throw error;
        })
      );
  }

  deleteSale(id: string): Observable<any> {
    return this.http.post(`${environment.apiUrl}Sale/delete-sale`, { id })
      .pipe(
        catchError(error => {
          console.error('Error deleting sale:', error);
          throw error;
        })
      );
  }

  // Helper method to generate unique IDs
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
  }


  // Common Swal Alert Function
  showSwalAlert(title: string, message: string, icon: 'success' | 'error' | 'warning' | 'info'): void {
    Swal.fire({
      title: title,
      text: message,
      icon: icon,
      confirmButtonText: 'OK',
      confirmButtonColor: '#7066e0',
    });
  }
}
