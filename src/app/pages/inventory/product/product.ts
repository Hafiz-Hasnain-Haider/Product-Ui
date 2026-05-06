import { Component, OnInit, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ColDef, IDatasource, IGetRowsParams, GridApi, GridOptions } from 'ag-grid-community';
import { ToastrService } from 'ngx-toastr';
import { CommonApiService } from '../../../services/common-api.data.service';
import { PaginationService } from '../../../services/pagination.service';
import { Tooltip } from "../../../shared/tooltip/tooltip";
import { AppInputComponent } from "../../../shared/app-input/app-input.component";
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { AgGridAngular } from 'ag-grid-angular';
import { DeleteConfirmModalComponent } from '../../../components/modals/delete-confirm-modal/delete-confirm-modal';
import { TranslocoPipe } from '@ngneat/transloco';
import { InputSelectComponent } from '../../../shared/input-select/input-select.component';

interface DropdownItems {
  id: string;
  name?: string;
  productName?: string;
  categoryName?: string;
}

interface selectOptions {
  label: string; value: boolean
}

interface ProductPayload {
  id?: string;
  productName: string;
  categoryId: string;
  price: number;
  stock: number;
  categoryName?: string;
  createdDate?: string;
}

@Component({
  selector: 'app-product',
  imports: [ReactiveFormsModule, FormsModule, AgGridAngular, Tooltip, DeleteConfirmModalComponent, TranslocoPipe, AppInputComponent, InputSelectComponent],
  standalone: true,
  templateUrl: './product.html'
})
export class Product implements OnInit, AfterViewInit {
  public productForm!: FormGroup;
  public products: ProductPayload[] = [];
  public categories: DropdownItems[] = [];
  public colors: DropdownItems[] = [];
  public selectedColor: string = '';
  public suppliers: DropdownItems[] = [];
  public currentProductId: string | null = null;
  public columnDefs: ColDef<ProductPayload>[] = [];
  public units: DropdownItems[] = [];
  public editMode: boolean = false;
  public statusOptions: selectOptions[] = [{ label: 'Active', value: true }, { label: 'Inactive', value: false },];
  public isDeleteModalOpen: boolean = false;
  public productToDelete: ProductPayload | null = null;
  public gridApi!: GridApi;
  public gridOptions: GridOptions = {};
  public formSubmitted: boolean = false;

  constructor(
    private fb: FormBuilder,
    private commonApiService: CommonApiService,
    private paginationService: PaginationService,
    private toastr: ToastrService
  ) { }

  public ngOnInit(): void {
    this.createColumns();
    this.initForm();
    this.gridOptions = {
      onGridReady: (params) => {
        this.gridApi = params.api;
        this.fetchProducts();
      }
    };
    this.fetchCategories();
    this.fetchColors();
  }

  public ngAfterViewInit(): void {
    setTimeout(() => {
      const gridBody = document.querySelector('.ag-body-viewport');
      if (gridBody) {
        gridBody.addEventListener('wheel', (event: any) => {
          event.preventDefault();
          const element = gridBody as HTMLElement;
          element.scrollTop += event.deltaY;
        }, { passive: false });
        console.log('✅ Force scroll enabled');
      } else {
        console.log('❌ Grid body not found');
      }
    }, 1000);
  }

  private getDatasource(): IDatasource {
    const payload: any = {};
    if (this.selectedColor) {
      payload.color = this.selectedColor;
    }
    return {
      getRows: (params: IGetRowsParams) => {
        this.commonApiService.getAllProducts(payload).subscribe({
          next: (response: any) => {
            if (response.isSuccess && response.value) {
              const products = response.value;
              const lastRow = this.paginationService.calculateLastRow(params.startRow, products.length);
              params.successCallback(products, lastRow);
            } else {
              params.failCallback();
              this.toastr.error(response.errors || 'Failed to load products');
            }
          },
          error: () => {
            params.failCallback();
            this.toastr.error('Failed to load products');
          }
        });
      }
    };
  }

  private createColumns(): void {
    this.columnDefs = [
      { field: 'productName', headerName: 'Name', flex: 1, wrapHeaderText: false },
      { field: 'price', headerName: 'Price', flex: 1, wrapHeaderText: false },
      { field: 'createdDate', headerName: 'Created Date', flex: 1, wrapHeaderText: false },
      { field: 'stock', headerName: 'Stock', flex: 1, wrapHeaderText: false },
      {
        headerName: 'Action',
        flex: 0.8,
        wrapHeaderText: false,
        cellRenderer: () => `
          <div class="edit-btn-wrapper" style="display:flex; gap:6px; justify-content:right; align-items:center; margin-top:4px;">
            <button class="edit-btn w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center transition-all duration-200 hover:bg-blue-100 hover:scale-105 hover:shadow-md active:scale-95" title="Edit">
              <i class="fas fa-pencil-alt text-sm"></i>
            </button>
            <button data-action="delete" class="delete-btn w-8 h-8 rounded-lg bg-red-50 border border-red-200 text-red-500 flex items-center justify-center transition-all duration-200 hover:bg-red-100 hover:scale-105 hover:shadow-md active:scale-95" title="Delete">
              <i class="fas fa-trash text-sm"></i>
            </button>
          </div>
        `
      }]
  }

  private initForm(): void {
    this.productForm = this.fb.group({
      productName: ['', Validators.required],
      categoryId: [''],
      price: [0, [Validators.required, Validators.min(0)]],
      createdDate: [''],
      stock: [0, [Validators.required, Validators.min(0)]]
    });
  }

  get f() {
    return this.productForm.controls;
  }

  public fetchProducts(): void {
    if (this.gridApi) {
      this.gridApi.setGridOption('datasource', this.getDatasource());
    }
  }

  public nextPage(): void {
    this.paginationService.nextPage();
    this.fetchProducts();
  }

  public previousPage(): void {
    this.paginationService.previousPage();
    this.fetchProducts();
  }

  public fetchCategories(): void {
    this.commonApiService.getAllCategories().subscribe({
      next: (response: any) => {
        if (response.isSuccess && response.value) {
          this.categories = response.value.map((cat: any) => ({
            label: cat.categoryName,
            value: cat.id
          }));
        }
      },
      error: () => this.toastr.error('Failed to load categories')
    });
  }

  public fetchColors(): void {
    this.commonApiService.getAllCategories().subscribe({
      next: (response: any) => {
        if (response.isSuccess && response.value) {
          const uniqueColors = [...new Set(response.value.map((cat: any) => cat.color).filter((c: any) => c))];
          this.colors = uniqueColors.map((color: any, index: number) => ({
            id: index.toString(),
            label: color,
            value: color
          }));
        }
      },
      error: () => this.toastr.error('Failed to load colors')
    });
  }

  public onColorChange(selectedColor: string): void {
    this.selectedColor = selectedColor;
    this.fetchProducts();
  }

  public onSubmit(): void {
    this.formSubmitted = true;
    if (this.productForm.invalid) {
      this.toastr.warning('Please fill required fields');
      return;
    }
    const form = this.productForm.value;
    const payload: ProductPayload = {
      id: this.currentProductId || undefined,
      productName: form.productName,
      categoryId: form.categoryId || '',
      price: Number(form.price) || 0,
      stock: Number(form.stock) || 0
    };
    const request = this.editMode
      ? this.commonApiService.editProduct(payload)
      : this.commonApiService.saveProduct(payload);
    request.subscribe({
      next: (res: any) => {
        this.toastr.success(this.editMode ? 'Product updated successfully' : 'Product created successfully');
        this.fetchProducts();
        this.resetForm();
      },
      error: () => this.toastr.error('Operation failed')
    });
  }

  public onEdit(product: ProductPayload): void {
    this.editMode = true;
    this.currentProductId = product.id || null;
    this.productForm.patchValue(product);
  }

  public resetForm(): void {
    this.formSubmitted = false;
    this.productForm.reset({
      productName: '',
      categoryId: '',
      price: 0,
      createdDate: '',
      stock: 0
    });
    this.editMode = false;
    this.currentProductId = null;
  }

  public onCellClicked(event: any): void {
    const target = event.event?.target as HTMLElement;
    if (target?.classList.contains('edit-btn') || target?.closest('.edit-btn')) {
      this.onEdit(event.data);
    }
    if (target?.classList.contains('delete-btn') || target?.closest('.delete-btn')) {
      this.openDeleteModal(event.data);
    }
  }

  public openDeleteModal(item: ProductPayload): void {
    this.productToDelete = item;
    this.isDeleteModalOpen = true;
  }

  public closeDeleteModal(): void {
    this.isDeleteModalOpen = false;
    this.productToDelete = null;
  }

  public confirmDelete(): void {
    if (!this.productToDelete?.id) return;
    this.commonApiService.deleteProduct(this.productToDelete.id).subscribe({
      next: (res: any) => {
        this.toastr.success('Product deleted successfully');
        this.fetchProducts();
        this.closeDeleteModal();
      },
      error: () => this.toastr.error('Delete failed')
    });
  }
}