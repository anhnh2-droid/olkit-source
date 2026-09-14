import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ButtonGroupOrientation = 'horizontal' | 'vertical';
export type ButtonGroupSize = 'xs' | 'sm' | 'base' | 'l';
export type ButtonGroupColor = 'gray' | 'white' | 'brand';

/**
 * Thang kích thước đo từ Figma `ol-button-group` #1149:31694 (trục `Size`).
 *
 *   xs   cao 28  đệm 6/12   chữ 12
 *   sm   cao 36  đệm 8/12   chữ 14
 *   base cao 40  đệm 10/16  chữ 14
 *   l    cao 48  đệm 12/20  chữ 16
 *
 * Áp xuống CON qua hai đường:
 *
 *   `[&>*]` / `[&>*_button]`      nút `<button>` trần
 *   `[&>ol-button>button]:…!`     nút bên trong `ol-button`
 *
 * Đường thứ hai cần `!` vì `ol-button` tự dựng `h-*`/`px-*` trong `computed()`
 * riêng — không có `!` thì đo ra 32px trong khi nhóm đặt `size="l"` (48px), và
 * docs buộc phải dựng nút trần để hiển thị đúng.
 */
const SIZE_CLASSES: Record<ButtonGroupSize, string[]> = {
  xs: [
    '[&>*]:h-7',
    '[&>*]:px-3',
    '[&>*]:text-xs',
    '[&>*_button]:h-7',
    '[&>*_button]:px-3',
    '[&>ol-button>button]:h-7!',
    '[&>ol-button>button]:px-3!',
    '[&>ol-button>button]:text-xs!',
  ],
  sm: [
    '[&>*]:h-9',
    '[&>*]:px-3',
    '[&>*]:text-sm',
    '[&>*_button]:h-9',
    '[&>*_button]:px-3',
    '[&>ol-button>button]:h-9!',
    '[&>ol-button>button]:px-3!',
    '[&>ol-button>button]:text-sm!',
  ],
  base: [
    '[&>*]:h-10',
    '[&>*]:px-4',
    '[&>*]:text-sm',
    '[&>*_button]:h-10',
    '[&>*_button]:px-4',
    '[&>ol-button>button]:h-10!',
    '[&>ol-button>button]:px-4!',
    '[&>ol-button>button]:text-sm!',
  ],
  l: [
    '[&>*]:h-12',
    '[&>*]:px-5',
    '[&>*]:text-base',
    '[&>*_button]:h-12',
    '[&>*_button]:px-5',
    '[&>ol-button>button]:h-12!',
    '[&>ol-button>button]:px-5!',
    '[&>ol-button>button]:text-base!',
  ],
};

/**
 * Trục `Color` của Figma chỉ có `Gray` và `White`. `brand` là giá trị code có
 * thêm, không có nguồn thiết kế — giữ lại cho tương thích ngược, ánh xạ sang
 * token brand cùng họ.
 */
const COLOR_CLASSES: Record<ButtonGroupColor, string[]> = {
  gray: ['[&>*]:bg-neutral-secondary-medium', '[&>*]:border-default-medium'],
  white: ['[&>*]:bg-neutral-primary-soft', '[&>*]:border-default'],
  brand: ['[&>*]:bg-brand-soft', '[&>*]:border-brand-subtle'],
};

@Component({
  selector: 'ol-button-group',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './button-group.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'containerClasses()',
    role: 'group',
  },
})
export class OlButtonGroup {
  readonly orientation = input<ButtonGroupOrientation>('horizontal');
  readonly size = input<ButtonGroupSize>('sm');
  readonly color = input<ButtonGroupColor>('white');
  readonly shadow = input<boolean>(true);
  readonly fullWidth = input<boolean>(false);

  readonly containerClasses = computed(() => {
    const isVertical = this.orientation() === 'vertical';
    const isFull = this.fullWidth();
    const hasShadow = this.shadow();

    const classes: string[] = [
      'relative',
      'isolate',
      isFull ? 'flex w-full' : 'inline-flex',
      isVertical ? 'flex-col -space-y-px' : 'flex-row -space-x-px',
      'rounded-md',
      // Dùng mặc định khi nhận giá trị ngoài union. Người dùng truyền
      // `[size]="undefined"` (binding vào state chưa có khoá) từng làm cả trang
      // sập với `SIZE_CLASSES[...] is not iterable` — component không được ném
      // lỗi vì một thuộc tính sai.
      ...(SIZE_CLASSES[this.size()] ?? SIZE_CLASSES.sm),
      ...(COLOR_CLASSES[this.color()] ?? COLOR_CLASSES.white),
    ];

    if (isFull) {
      // Nhóm rộng 100% mà con vẫn co theo nội dung thì thừa một khoảng trống
      // bên phải — đo `/button-group` ở 768px: nhóm 259 -> 303px trong khi
      // tổng bề rộng con giữ nguyên 260px. Cho con chia đều phần dư.
      //
      // Hai đường như SIZE_CLASSES: `[&>*]` cho nút trần, `[&>ol-button]` cho
      // nút bọc trong `ol-button` (bản thân thẻ bọc mới là con của nhóm).
      classes.push('[&>*]:flex-1', '[&>ol-button]:flex-1');
    }

    if (hasShadow) {
      classes.push('shadow-xs');
    }

    if (isVertical) {
      // Vertical corner radiuses
      classes.push(
        '[&>*:first-child]:rounded-t-md [&>*:first-child]:rounded-b-none',
        '[&>*:first-child_button]:rounded-t-md [&>*:first-child_button]:rounded-b-none',
        '[&>*:last-child]:rounded-b-md [&>*:last-child]:rounded-t-none',
        '[&>*:last-child_button]:rounded-b-md [&>*:last-child_button]:rounded-t-none',
        '[&>*:not(:first-child):not(:last-child)]:rounded-none',
        '[&>*:not(:first-child):not(:last-child)_button]:rounded-none',
        '[&>*:only-child]:rounded-md',
        '[&>*:only-child_button]:rounded-md',
      );
    } else {
      // Horizontal corner radiuses
      classes.push(
        '[&>*:first-child]:rounded-s-md [&>*:first-child]:rounded-e-none',
        '[&>*:first-child_button]:rounded-s-md [&>*:first-child_button]:rounded-e-none',
        '[&>*:last-child]:rounded-e-md [&>*:last-child]:rounded-s-none',
        '[&>*:last-child_button]:rounded-e-md [&>*:last-child_button]:rounded-s-none',
        '[&>*:not(:first-child):not(:last-child)]:rounded-none',
        '[&>*:not(:first-child):not(:last-child)_button]:rounded-none',
        '[&>*:only-child]:rounded-md',
        '[&>*:only-child_button]:rounded-md',
      );
    }

    // Layer elevation on hover & focus
    classes.push(
      '[&>*]:hover:z-10',
      '[&>*]:focus-within:z-20',
      '[&>*_button]:hover:z-10',
      '[&>*_button]:focus:z-20',
    );

    return classes.join(' ');
  });
}
