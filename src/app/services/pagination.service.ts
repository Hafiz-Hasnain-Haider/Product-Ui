import { Injectable } from '@angular/core';
import { IGetRowsParams } from 'ag-grid-community';

interface PaginationPayload {
  page: number;
  pageSize: number;
  sorts?: any[];
  filters?: any[];
  groups?: any[];
  aggregates?: any[];
  groupPaging?: boolean;
  includeSubGroupCount?: boolean;
  skip?: number;
  take?: number;
  caseSensitiveFilter?: boolean;
  isExcelExportRequest?: boolean;
  searchTerm?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PaginationService {
  private currentPage: number = 1;
  private pageSize: number = 10;

  setPageSize(size: number): void {
    this.pageSize = size;
  }

  getPageSize(): number {
    return this.pageSize;
  }

  setCurrentPage(page: number): void {
    this.currentPage = page;
  }

  getCurrentPage(): number {
    return this.currentPage;
  }

  calculateCurrentPage(startRow: number): number {
    return Math.floor(startRow / this.pageSize) + 1;
  }

  buildGridQueryDto(params: IGetRowsParams, additionalFilters?: Partial<PaginationPayload>): PaginationPayload {
    const currentPage = this.calculateCurrentPage(params.startRow);
    this.currentPage = currentPage;

    const payload: PaginationPayload = {
      page: currentPage,
      pageSize: this.pageSize,
      sorts: [],
      filters: [],
      groups: [],
      aggregates: [],
      groupPaging: false,
      includeSubGroupCount: false,
      skip: params.startRow,
      take: this.pageSize,
      caseSensitiveFilter: false,
      isExcelExportRequest: false,
      ...additionalFilters
    };

    return payload;
  }

  nextPage(): number {
    this.currentPage++;
    return this.currentPage;
  }

  previousPage(): number {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
    return this.currentPage;
  }

  reset(): void {
    this.currentPage = 1;
  }

  calculateLastRow(startRow: number, dataLength: number): number {
    return dataLength < this.pageSize ? startRow + dataLength : -1;
  }
}
