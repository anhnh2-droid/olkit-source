import {
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  ElementRef,
  HostListener,
  TemplateRef,
  computed,
  forwardRef,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlIcon } from '../../icon/icon.component';
import { OlSpinner } from '../../spinner/spinner.component';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';

/**
 * Thang cỡ theo Figma: `sm | base | lg`. `'md'` là BÍ DANH của `'base'`,
 * giữ cho mã cũ chạy tiếp và sẽ bỏ ở bản sau — dùng `'base'` cho mã mới.
 */
export type AutocompleteSize = 'sm' | 'base' | 'lg' | 'md';
export type AutocompleteState = 'default' | 'error' | 'success';

export interface AutocompleteOption {
  label: string;
  value: any;
  subLabel?: string;
  avatar?: string;
  badge?: string;
  group?: string;
  disabled?: boolean;
  [key: string]: any;
}

let uniqueAutocompleteId = 0;

@Component({
  selector: 'ol-autocomplete',
  standalone: true,
  imports: [CommonModule, FormsModule, OlIcon, OlSpinner],
  templateUrl: './autocomplete.component.html',
  host: {
    // Họ form dùng chung một quy ước: host `block w-full`. Không khai thì thẻ
    // tuỳ biến mặc định `display: inline` và bề rộng chạy theo NỘI DUNG —
    // `ol-autocomplete` phình 240 -> 268px khi gõ chữ vì cụm icon phải chèn
    // thêm nút xoá. Sửa từng cái là vá lẻ, nên chốt cho cả họ.
    class: 'block w-full',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => OlAutocomplete),
      multi: true,
    },
  ],
})
export class OlAutocomplete implements ControlValueAccessor {
  readonly value = model<any>(null);
  readonly options = input<any[]>([]);
  readonly label = input<string>('');
  readonly placeholder = input<string>('Tìm kiếm hoặc chọn...');
  readonly labelKey = input<string>('label');
  readonly valueKey = input<string>('value');
  readonly multiple = input<boolean>(false);
  /**
   * Khai bằng `model()` thay vì `input()` để Reactive Forms khoá được component:
   * `setDisabledState()` cần `set()` giá trị, mà `input()` chỉ đọc. Cách dùng từ
   * ngoài không đổi — `[disabled]="true"` và `disabled()` trong template vẫn như cũ.
   */
  readonly disabled = model<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly loading = input<boolean>(false);
  readonly size = input<AutocompleteSize>('base');

  /** Cỡ đã quy bí danh: `'md'` -> `'base'`. Template so với cái này. */

  protected readonly resolvedSize = computed(() => (this.size() === 'md' ? 'base' : this.size()));
  readonly state = input<AutocompleteState>('default');
  readonly required = input<boolean>(false);
  readonly showAsterisk = input<boolean>(false);
  readonly helperText = input<string>('');
  readonly errorText = input<string>('');
  readonly id = input<string>('');
  readonly allowCreate = input<boolean>(false);
  readonly emptyText = input<string>('Không tìm thấy kết quả phù hợp');
  readonly groupBy = input<string>('');

  readonly createOption = output<string>();

  @ContentChild('optionTemplate') optionTemplate?: TemplateRef<any>;

  private readonly generatedId = `ol-autocomplete-${uniqueAutocompleteId++}`;
  protected readonly inputId = computed(() => this.id() || this.generatedId);
  readonly helperId = computed(() => `${this.inputId()}-helper`);
  readonly listboxId = computed(() => `${this.inputId()}-listbox`);
  readonly describedBy = computed(() => (this.helperText() ? this.helperId() : null));
  readonly ariaInvalid = computed(() => (this.state() === 'error' ? 'true' : null));

  /** Id của mục đang được đánh dấu — trình đọc màn hình đọc mục này khi
   *  người dùng dùng phím mũi tên (WAI-ARIA combobox pattern). */
  readonly activeOptionId = computed(() => {
    const idx = this.activeIndex();
    return idx >= 0 ? `${this.listboxId()}-option-${idx}` : null;
  });

  optionId(index: number): string {
    return `${this.listboxId()}-option-${index}`;
  }

  readonly searchQuery = signal<string>('');
  readonly isOpen = signal<boolean>(false);
  readonly activeIndex = signal<number>(-1);

  private onChange: (val: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(private readonly elementRef: ElementRef) {}

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen.set(false);
    }
  }

  // Filtered options based on search query
  readonly filteredOptions = computed(() => {
    const list = this.options() || [];
    const query = this.searchQuery().trim().toLowerCase();
    if (!query) return list;

    return list.filter((item) => {
      const text = this.getItemLabel(item).toLowerCase();
      const sub = (item?.subLabel || '').toLowerCase();
      return text.includes(query) || sub.includes(query);
    });
  });

  /**
   * Gom gợi ý thành nhóm theo khoá `groupBy`, cùng lối với `labelKey`/`valueKey`
   * — giá trị của khoá ấy là tên nhóm.
   *
   * Nhóm giữ đúng THỨ TỰ XUẤT HIỆN đầu tiên trong `options`, không tự sắp xếp:
   * nơi gọi đã sắp rồi thì sắp lại là phá ý định của họ.
   *
   * Không đặt `groupBy` thì trả về đúng một nhóm tên rỗng, để template chỉ có
   * một đường render thay vì hai nhánh song song.
   */
  readonly groupedOptions = computed<{ ten: string; items: any[] }[]>(() => {
    const list = this.filteredOptions();
    const khoa = this.groupBy();
    if (!khoa) return [{ ten: '', items: list }];

    const nhom = new Map<string, any[]>();
    for (const item of list) {
      const ten = `${item?.[khoa] ?? ''}`;
      const cu = nhom.get(ten);
      if (cu) cu.push(item);
      else nhom.set(ten, [item]);
    }
    return [...nhom].map(([ten, items]) => ({ ten, items }));
  });

  /**
   * Tên nhóm cần chèn TRƯỚC phần tử ở chỉ số `idx`, hoặc `null` nếu không.
   *
   * Template giữ vòng lặp PHẲNG rồi chèn tiêu đề, không lồng hai `@for` theo
   * nhóm: `activeIndex()` và `optionId(idx)` đều đánh theo chỉ số phẳng, lồng
   * vào thì `$index` reset mỗi nhóm và điều hướng bàn phím sai hết.
   */
  tenNhomTaiVitri(idx: number): string | null {
    const khoa = this.groupBy();
    if (!khoa) return null;
    const list = this.filteredOptions();
    const ten = `${list[idx]?.[khoa] ?? ''}`;
    if (!ten) return null;
    const truoc = idx > 0 ? `${list[idx - 1]?.[khoa] ?? ''}` : null;
    return ten === truoc ? null : ten;
  }

  getItemLabel(item: any): string {
    if (!item) return '';
    if (typeof item === 'string' || typeof item === 'number') return `${item}`;
    return item[this.labelKey()] || item.label || item.name || item.title || JSON.stringify(item);
  }

  getItemValue(item: any): any {
    if (!item) return null;
    if (typeof item === 'string' || typeof item === 'number') return item;
    return this.valueKey() && item[this.valueKey()] !== undefined ? item[this.valueKey()] : item;
  }

  isSelected(item: any): boolean {
    const val = this.value();
    const itemVal = this.getItemValue(item);
    if (this.multiple()) {
      if (!Array.isArray(val)) return false;
      return val.some((v) => this.areValuesEqual(v, itemVal));
    }
    return this.areValuesEqual(val, itemVal);
  }

  private areValuesEqual(a: any, b: any): boolean {
    if (a === b) return true;
    if (!a || !b) return false;
    if (typeof a === 'object' && typeof b === 'object') {
      const k = this.valueKey();
      if (k && a[k] !== undefined && b[k] !== undefined) return a[k] === b[k];
      return JSON.stringify(a) === JSON.stringify(b);
    }
    return false;
  }

  onInputFocus(): void {
    if (this.disabled() || this.readonly()) return;
    this.isOpen.set(true);
  }

  onSearchChange(val: string): void {
    this.searchQuery.set(val);
    this.isOpen.set(true);
    this.activeIndex.set(0);
  }

  selectOption(item: any): void {
    if (item?.disabled) return;
    const itemVal = this.getItemValue(item);

    if (this.multiple()) {
      const current = Array.isArray(this.value()) ? [...this.value()] : [];
      const idx = current.findIndex((v) => this.areValuesEqual(v, itemVal));
      if (idx >= 0) {
        current.splice(idx, 1);
      } else {
        current.push(itemVal);
      }
      this.value.set(current);
      this.onChange(current);
    } else {
      this.value.set(itemVal);
      this.searchQuery.set(this.getItemLabel(item));
      this.onChange(itemVal);
      this.isOpen.set(false);
    }
    this.onTouched();
  }

  removeTag(valToRemove: any, event: MouseEvent): void {
    event.stopPropagation();
    if (this.disabled() || this.readonly()) return;
    if (this.multiple() && Array.isArray(this.value())) {
      const updated = this.value().filter((v: any) => !this.areValuesEqual(v, valToRemove));
      this.value.set(updated);
      this.onChange(updated);
      this.onTouched();
    }
  }

  clearAll(event: MouseEvent): void {
    event.stopPropagation();
    if (this.disabled() || this.readonly()) return;
    this.value.set(this.multiple() ? [] : null);
    this.searchQuery.set('');
    this.onChange(this.multiple() ? [] : null);
    this.onTouched();
  }

  onCreateNew(): void {
    const query = this.searchQuery().trim();
    if (query) {
      this.createOption.emit(query);
      this.isOpen.set(false);
    }
  }

  onKeyDown(event: KeyboardEvent): void {
    if (this.disabled() || this.readonly()) return;
    const list = this.filteredOptions();

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.isOpen.set(true);
        this.activeIndex.update((i) => (i < list.length - 1 ? i + 1 : 0));
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.isOpen.set(true);
        this.activeIndex.update((i) => (i > 0 ? i - 1 : list.length - 1));
        break;
      case 'Enter':
        if (this.isOpen() && this.activeIndex() >= 0 && list[this.activeIndex()]) {
          event.preventDefault();
          this.selectOption(list[this.activeIndex()]);
        }
        break;
      case 'Escape':
        this.isOpen.set(false);
        break;
    }
  }

  getDisplayLabelForValue(val: any): string {
    const found = (this.options() || []).find((opt) =>
      this.areValuesEqual(this.getItemValue(opt), val),
    );
    return found ? this.getItemLabel(found) : `${val}`;
  }

  // CVA Implementation
  writeValue(val: any): void {
    this.value.set(val);
    if (!this.multiple() && val !== null && val !== undefined) {
      this.searchQuery.set(this.getDisplayLabelForValue(val));
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }
}
