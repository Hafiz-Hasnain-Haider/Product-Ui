import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-delete-confirm-modal',
  templateUrl: './delete-confirm-modal.html',
  styleUrls: ['./delete-confirm-modal.css'],
  standalone: true,
  imports: [CommonModule],
})
export class DeleteConfirmModalComponent {
  @Input() isOpen = false;
  @Input() title = 'Confirm Delete';
  @Input() message = 'Are you sure you want to delete this item?';
  @Input() itemName = '';
  @Input() confirmButtonText = 'Delete';
  @Input() cancelButtonText = 'Cancel';
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  onConfirm() {
    this.confirm.emit();
  }

  onCancel() {
    this.cancel.emit();
  }

  onBackdropClick() {
    this.cancel.emit();
  }
}
