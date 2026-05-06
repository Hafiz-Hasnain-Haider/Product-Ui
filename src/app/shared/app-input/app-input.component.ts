import { Component, Input, Output, EventEmitter, forwardRef, Inject, Optional, Injector } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule, ReactiveFormsModule, NgControl } from '@angular/forms';
import { TRANSLOCO_SCOPE, TranslocoScope, TranslocoPipe } from '@ngneat/transloco';

@Component({
  selector: 'app-input',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, TranslocoPipe],
  templateUrl: './app-input.component.html',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AppInputComponent),
      multi: true
    }
  ]
})
export class AppInputComponent implements ControlValueAccessor {
  @Input() label: string = '';
  @Input() type: string = 'text';
  @Input() placeholder: string = '';
  @Input() required: boolean = false;
  @Input() readonly: boolean = false;
  @Input() class: string = '';
  @Input() min?: number;
  @Input() max?: number;
  @Input() step?: string;
  @Input() controlName: string = '';
  @Input() formSubmitted: boolean = false;
  @Input() isTextarea: boolean = false;
  @Input() rows: number = 15;

  value: any = '';
  showPassword: boolean = false;
  onChange: (value: any) => void = () => { };
  onTouched: () => void = () => { };

  get isPassword(): boolean {
    return this.type === 'password';
  }

  get inputType(): string {
    return this.isPassword && this.showPassword ? 'text' : this.type;
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  constructor(@Optional() @Inject(TRANSLOCO_SCOPE) private translocoScope: TranslocoScope, private injector: Injector) { }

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

  get errorMessage(): string {
    const errors = this.ngControl?.errors;
    if (!errors) return '';

    if (errors['required']) {
      return `${this.label || this.controlName} is required`;
    }
    if (errors['min']) {
      return `Minimum value is ${errors['min'].min}`;
    }
    if (errors['max']) {
      return `Maximum value is ${errors['max'].max}`;
    }
    if (errors['email']) {
      return 'Invalid email format';
    }
    if (errors['pattern']) {
      return 'Invalid format';
    }

    return 'Enter valid value';
  }

  get isRtl(): boolean {
    return document.dir === 'rtl';
  }

  @Output() valueChange: EventEmitter<any> = new EventEmitter<any>();

  writeValue(value: any): void {
    this.value = value;
  }

  registerOnChange(fn: (value: any) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  onInputChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    let newValue = target.type === 'number' ? Number(target.value) : target.value;
    // Prevent negative numbers for number type
    if (this.type === 'number' && typeof newValue === 'number' && newValue < 0) {
      newValue = 0;
      target.value = '0';
    }

    this.value = newValue;
    this.onChange(newValue);
    this.valueChange.emit(newValue);
  }

  onBlur(): void {
    this.onTouched();
  }

  get labelClasses(): string {
    return this.isRtl ? 'text-right' : 'text-left';
  }
}
