import { Component, Input } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';

@Component({
  selector: 'app-chip',
  standalone: true,
  templateUrl: './chip.component.html'
})
export class ChipComponent implements ICellRendererAngularComp {
  @Input() isActive: boolean = true;
  params: any;

  agInit(params: any): void {
    this.params = params;
    this.isActive = params.value;
  }

  refresh(params: any): boolean {
    this.isActive = params.value;
    return true;
  }

  get badgeClass(): string {
    return this.isActive
      ? 'bg-green-50 text-green-600 border-green-200'
      : 'bg-red-50 text-red-600 border-red-200';
  }

  get text(): string {
    return this.isActive ? 'Active' : 'In Active';
  }
}
