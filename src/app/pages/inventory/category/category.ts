import { Component, OnInit, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonApiService } from '../../../services/common-api.data.service';
import { PaginationService } from '../../../services/pagination.service';
import { ReactiveFormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Tooltip } from "../../../shared/tooltip/tooltip";
import { DeleteConfirmModalComponent } from '../../../components/modals/delete-confirm-modal/delete-confirm-modal';
import { InputSelectComponent } from '../../../shared/input-select/input-select.component';
import { AppInputComponent } from "../../../shared/app-input/app-input.component";
import { ChipComponent } from '../../../shared/chip/chip.component';
import { ColDef, IDatasource, IGetRowsParams, GridApi, GridOptions } from 'ag-grid-community';
import { AgGridAngular } from 'ag-grid-angular';
import { TranslocoPipe } from '@ngneat/transloco';
import { STATUS_OPTIONS } from '../../../core/const';

interface CategoryPayload {
  id?: string;
  categoryName: string;
  color?: string;
  description?: string;
  isActive: boolean;
}
@Component({
  selector: 'app-category',
  templateUrl: './category.html',
  styleUrls: ['./category.css'],
  standalone: true,
  imports: [ReactiveFormsModule, AgGridAngular, Tooltip, DeleteConfirmModalComponent, TranslocoPipe, InputSelectComponent, AppInputComponent],
})
export class CategoryComponent implements OnInit, AfterViewInit {
  public mdForm!: FormGroup;
  public colDefs: ColDef[] = [];
  public isOpen: boolean = false;
  public titleCheck: boolean = false;
  public save: boolean = false;
  public isDeleteModalOpen: boolean = false;
  public categoryToDelete: CategoryPayload | null = null;
  public formSubmitted: boolean = false;
  public statusOptions = STATUS_OPTIONS;
  public gridApi!: GridApi;
  public gridOptions: GridOptions = {};

  constructor(
    private fb: FormBuilder,
    private commonApiService: CommonApiService,
    private paginationService: PaginationService,
    private toastr: ToastrService
  ) { }

  public ngOnInit(): void {
    this.createColumns();
    this.mdForm = this.fb.group({
      id: [''],
      categoryName: ['', Validators.required],
      color: ['', Validators.required],
      description: [''],
      isActive: [true]
    });
    this.gridOptions = {
      onGridReady: (params) => {
        this.gridApi = params.api;
        this.fetchCategories();
      }
    };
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

  public createColumns(): void {
    this.colDefs = [
      { headerName: 'Category Name', field: 'categoryName', flex: 1.5 },
      { headerName: 'Color', field: 'color', flex: 1.5 },
      { headerName: 'Description', field: 'description', flex: 2 },
      {
        headerName: 'Status',
        field: 'isActive',
        cellRenderer: ChipComponent,
        flex: 0.8
      },
      {
        headerName: 'Action',
        field: 'action',
        flex: 0.8,
        cellRenderer: () => `
          <div class="edit-btn-wrapper" style="display:flex; gap:6px; justify-content:right; align-items:center; margin-top:4px;">
        <button class="edit-btn w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center transition-all duration-200 hover:bg-blue-100 hover:scale-105 hover:shadow-md active:scale-95" title="Edit">
          <i class="fas fa-pencil-alt text-sm"></i>
        </button>
        <button class="delete-btn w-8 h-8 rounded-lg bg-red-50 border border-red-200 text-red-500 flex items-center justify-center transition-all duration-200 hover:bg-red-100 hover:scale-105 hover:shadow-md active:scale-95" title="Delete">
          <i class="fas fa-trash text-sm"></i>
        </button>
      </div>`
      }
    ];
  }

  get fc() {
    return this.mdForm.controls;
  }

  private getDatasource(): IDatasource {
    return {
      getRows: (params: IGetRowsParams) => {
        this.commonApiService.getAllCategories().subscribe({
          next: (response: any) => {
            if (response.isSuccess && response.value) {
              const categories = response.value;
              const lastRow = this.paginationService.calculateLastRow(params.startRow, categories.length);
              params.successCallback(categories, lastRow);
            } else {
              params.failCallback();
              this.toastr.error(response.errors || 'Failed to load categories');
            }
          },
          error: () => {
            params.failCallback();
            this.toastr.error('Failed to load categories');
          }
        });
      }
    };
  }

  public fetchCategories(): void {
    if (this.gridApi) {
      this.gridApi.setGridOption('datasource', this.getDatasource());
    }
  }

  public openModal(item: CategoryPayload | null): void {
    if (item?.id) {
      this.titleCheck = true;
      this.mdForm.patchValue({
        id: item.id,
        color: item.color,
        categoryName: item.categoryName,
        description: item.description,
        isActive: item.isActive
      });
    } else {
      this.titleCheck = false;
      this.resetForm();
    }
    this.isOpen = true;
  }

  public closeModal(): void {
    this.isOpen = false;
    this.save = false;
    this.formSubmitted = false;
    this.resetForm();
  }

  public saveData(): void {
    this.formSubmitted = true;
    this.save = true;
    if (this.mdForm.invalid) return;
    const { id, ...data } = this.mdForm.value;
    const request =
      this.titleCheck
        ? this.commonApiService.editCategory({ id, ...data })
        : this.commonApiService.saveCategory(data);
    request.subscribe({
      next: (res: any) => {
        this.toastr.success('Saved successfully');
        this.fetchCategories();
        this.closeModal();
      },
      error: () => this.toastr.error('Operation failed')
    });
  }

  public onCellClicked(event: any): void {
    const target = event.event?.target as HTMLElement;
    if (target?.classList.contains('edit-btn') || target?.closest('.edit-btn')) {
      this.openModal(event.data);
    }
    if (target?.classList.contains('delete-btn') || target?.closest('.delete-btn')) {
      this.openDeleteModal(event.data);
    }
  }

  public openDeleteModal(item: CategoryPayload): void {
    this.categoryToDelete = item;
    this.isDeleteModalOpen = true;
  }

  public closeDeleteModal(): void {
    this.isDeleteModalOpen = false;
    this.categoryToDelete = null;
  }

  public confirmDelete(): void {
    if (!this.categoryToDelete?.id) return;
    this.commonApiService.deleteCategory(this.categoryToDelete.id).subscribe({
      next: (res: any) => {
        this.toastr.success('Deleted successfully');
        this.fetchCategories();
        this.closeDeleteModal();
      },
      error: () => this.toastr.error('Delete failed')
    });
  }

  public resetForm(): void {
    this.formSubmitted = false;
    this.mdForm.reset({ id: '', categoryName: '', color: '', description: '', isActive: true });
  }
}

