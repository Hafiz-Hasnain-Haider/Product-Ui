import { Component, Input, Output, EventEmitter, forwardRef, TemplateRef, ContentChild, Inject, Optional, Injector } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule, ReactiveFormsModule, NgControl } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoPipe } from '@ngneat/transloco';

@Component({
  selector: 'app-input-select',
  standalone: true,
  imports: [NgTemplateOutlet, FormsModule, ReactiveFormsModule, NgSelectModule, TranslocoPipe],
  templateUrl: './input-select.component.html',
  styleUrls: ['./input-select.component.css'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputSelectComponent),
      multi: true
    }
  ]
})
export class InputSelectComponent implements ControlValueAccessor {
  @Input() label: string = '';
  @Input() placeholder: string = '';
  @Input() required: boolean = false;
  @Input() translate: boolean = false;
  @Input() readonly: boolean = false;
  @Input() class: string = '';
  @Input() controlName: string = '';
  @Input() formSubmitted: boolean = false;

  // ng-select specific inputs
  @Input() items: any[] = [];
  @Input() bindLabel: string = '';
  @Input() bindValue: string = '';
  @Input() displayKeys: string[] = []; // Multiple keys to concatenate for display
  @Input() valueKey: string = ''; // Key for the value
  @Input() virtualScroll: boolean = true;
  @Input() clearable: boolean = true;
  @Input() searchable: boolean = true;
  @Input() multiple: boolean = false;
  @Input() loading: boolean = false;
  @Input() typeahead: any = null;

  @Output() change = new EventEmitter<any>();
  @Output() scroll = new EventEmitter<any>();
  @Output() search = new EventEmitter<any>();

  @ContentChild('optionTemplate') optionTemplate!: TemplateRef<any>;
  @ContentChild('labelTemplate') labelTemplate!: TemplateRef<any>;

  constructor(private injector: Injector) { }

  value: any = null;
  onChange: (value: any) => void = () => { };
  onTouched: () => void = () => { };

  private _ngControl: NgControl | null = null;

  get ngControl(): NgControl | null {
    if (!this._ngControl) {
      this._ngControl = this.injector.get(NgControl, null);
    }
    return this._ngControl;
  }

  get isInvalid(): boolean {
    return !!this.ngControl?.invalid && !!(this.ngControl?.touched || this.ngControl?.dirty || this.formSubmitted);
  }

  get isRtl(): boolean {
    return document.dir === 'rtl';
  }

  writeValue(value: any): void {
    this.value = value;
  }

  registerOnChange(fn: (value: any) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  onBlur(): void {
    this.onTouched();
  }

  // Get formatted display text by concatenating displayKeys values
  getDisplayText(item: any): string {
    if (!item || !this.displayKeys || this.displayKeys.length === 0) {
      return item?.[this.bindLabel] || item?.[this.valueKey] || '';
    }
    return this.displayKeys
      .map(key => item[key])
      .filter(val => val !== undefined && val !== null && val !== '')
      .join(' ');
  }

  // Get value for bindValue
  getItemValue(item: any): any {
    if (this.valueKey && item) {
      return item[this.valueKey];
    }
    return this.bindValue ? item?.[this.bindValue] : item;
  }

  get labelClasses(): string {
    return this.isRtl ? 'text-right' : 'text-left';
  }
}
