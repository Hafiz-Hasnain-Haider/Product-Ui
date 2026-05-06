import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from '../components/layout/navbar/navbar';
import { PerfectScrollbarDirective } from '../components/layout/sidebar/perfect-scrollbar.directive';
import { SidebarComponent } from '../components/layout/sidebar/sidebar';
import { AgGridModule, AgGridAngular } from 'ag-grid-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule,
    SidebarComponent,
    NavbarComponent,
    PerfectScrollbarDirective,
    AgGridModule,
    AgGridAngular,
    TranslocoModule,
    NgSelectModule,
  ],
  exports: [
    RouterModule,
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule,
    SidebarComponent,
    NavbarComponent,
    PerfectScrollbarDirective,
    AgGridModule,
    AgGridAngular,
    TranslocoModule,
    NgSelectModule,
  ], // ✅ Export if needed
})
export class MySharedModule { }
