import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewChild,
  computed,
  input,
  model,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { OlIcon } from '../../icon/icon.component';
import { CommonModule } from '@angular/common';

let nextTagInputId = 0;

/**
 * Trục `Size` của Figma `ol-tag-input` (#1149:49173): `[sm|base|lg|xl]`.
 * Đo Figma — cao 36/40/48/52px, padding 8/10/12/14px, bo góc **12px ở cả bốn
 * size**, chữ 14px cho sm+base và 16px cho lg+xl. Code trước đây không có
 * trục size nào và dùng `rounded-xl` (24px).
 */
export type TagInputSize = 'sm' | 'base' | 'lg' | 'xl';

@Component({
  selector: 'ol-tag-input',
  standalone: true,
  imports: [CommonModule, FormsModule, OlIcon],
  templateUrl: './tag-input.component.html',
  host: {
    // Họ form dùng chung một quy ước: host `block w-full`. Không khai thì thẻ
    // tuỳ biến mặc định `display: inline` và bề rộng chạy theo NỘI DUNG —
    // `ol-autocomplete` phình 240 -> 268px khi gõ chữ vì cụm icon phải chèn
    // thêm nút xoá. Sửa từng cái là vá lẻ, nên chốt cho cả họ.
    class: 'block w-full',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlTagInput {
  /** Id tự sinh khi nơi gọi không truyền id — để <label for> và
   *  aria-describedby luôn nối được với ô nhập. */
  private readonly uid = `ol-tag-input-${nextTagInputId++}`;

  readonly inputId = computed(() => this.id() || this.uid);
  readonly helperId = computed(() => `${this.inputId()}-helper`);
  readonly describedBy = computed(() => (this.helperText() ? this.helperId() : null));
  readonly ariaInvalid = computed(() => null);

  readonly tags = model<string[]>([]);
  readonly label = input<string>('');
  readonly placeholder = input<string>('Nhập từ khóa và nhấn Enter...');
  readonly disabled = input<boolean>(false);
  readonly helperText = input<string>('');
  readonly maxTags = input<number | undefined>(undefined);
  readonly id = input<string>('');
  readonly size = input<TagInputSize>('base');

  /**
   * Gom chiều cao + padding vào MỘT chuỗi thay vì nhiều `[class.X]`: hai class
   * cùng thuộc tính đều nằm trên thẻ thì trình duyệt chọn theo thứ tự luật CSS
   * chứ không theo thứ tự class, nên các nhánh phải loại trừ nhau từ chỗ sinh.
   */
  readonly boxSizeClass = computed(() => {
    switch (this.size()) {
      case 'sm':
        return 'min-h-9 p-2';
      case 'lg':
        return 'min-h-12 p-3';
      case 'xl':
        return 'min-h-13 p-3.5';
      default:
        return 'min-h-10 p-2.5';
    }
  });

  readonly fieldTextClass = computed(() =>
    this.size() === 'lg' || this.size() === 'xl' ? 'text-base' : 'text-sm',
  );

  readonly inputValue = signal<string>('');

  @ViewChild('tagInputField') tagInputEl!: ElementRef<HTMLInputElement>;

  onKeyDown(event: KeyboardEvent): void {
    if (this.disabled()) return;
    const text = this.inputValue().trim();

    if ((event.key === 'Enter' || event.key === ',') && text) {
      event.preventDefault();
      this.addTag(text);
    } else if (event.key === 'Backspace' && !this.inputValue() && this.tags().length > 0) {
      event.preventDefault();
      this.removeTag(this.tags().length - 1);
    }
  }

  addTag(tagText: string): void {
    const clean = tagText.replace(/,/g, '').trim();
    if (!clean) return;

    // `?? []`: `tags` là `model<string[]>([])`, nhưng bind `[tags]="undefined"`
    // ĐÈ MẤT giá trị mặc định — Angular chỉ dùng default khi input KHÔNG được
    // bind. Cùng lớp lỗi với `ol-badge`/`ol-textarea` — BUG-009.
    const hienTai = this.tags() ?? [];

    if (this.maxTags() !== undefined && hienTai.length >= (this.maxTags() ?? 0)) {
      return;
    }

    if (!hienTai.includes(clean)) {
      this.tags.update((current) => [...(current ?? []), clean]);
    }
    this.inputValue.set('');
  }

  removeTag(index: number): void {
    if (this.disabled()) return;
    this.tags.update((current) => current.filter((_, i) => i !== index));
  }

  focusInput(): void {
    if (!this.disabled() && this.tagInputEl) {
      this.tagInputEl.nativeElement.focus();
    }
  }
}
