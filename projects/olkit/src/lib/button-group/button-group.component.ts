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
    '[&>button]:px-3',
    '[&>*]:text-xs',
    '[&>*_button]:h-7',
    '[&>*_button]:px-3',
    '[&>ol-button>button]:h-7!',
    '[&>ol-button>button]:px-3!',
    '[&>ol-button>button]:text-xs!',
  ],
  sm: [
    '[&>*]:h-9',
    '[&>button]:px-3',
    '[&>*]:text-sm',
    '[&>*_button]:h-9',
    '[&>*_button]:px-3',
    '[&>ol-button>button]:h-9!',
    '[&>ol-button>button]:px-3!',
    '[&>ol-button>button]:text-sm!',
  ],
  base: [
    '[&>*]:h-10',
    '[&>button]:px-4',
    '[&>*]:text-sm',
    '[&>*_button]:h-10',
    '[&>*_button]:px-4',
    '[&>ol-button>button]:h-10!',
    '[&>ol-button>button]:px-4!',
    '[&>ol-button>button]:text-sm!',
  ],
  l: [
    '[&>*]:h-12',
    '[&>button]:px-5',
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
      // Nhóm DỌC: mọi nút phải rộng BẰNG NHAU, nếu không viền hai bên so le.
      //
      // Trục ngang của `flex-col` là trục phụ, mà `align-items` mặc định
      // `normal` để mỗi con co theo nội dung. Host `inline-flex` thì co theo
      // nút RỘNG NHẤT, nên nút chữ ngắn hơn hụt vào. Đo 2026-09-17 trên
      // `/button-group`: nhóm ["Ngày", "Tuần"] ra **61.1 và 58.9px — lệch
      // 2.2px**, trong khi hai thẻ bọc `ol-button` đều 61.1 (chính `<button>`
      // bên trong mới không giãn hết).
      //
      // Nhóm cùng trang KHÔNG lệch chỉ vì docs tự truyền `w-48` — tức người
      // dùng phải tự chống lỗi.
      //
      // `items-stretch` cho THẺ BỌC kéo hết bề rộng nhóm, nhưng `<button>` bên
      // trong KHÔNG tự giãn theo — đo lại vẫn lệch 2.2px. Phải ép riêng nó.
      //
      // `w-full` KHÔNG kèm `!`: nút CHỈ ICON mang `w-9` (36px cố định) và cần
      // giữ hình vuông. Bản thử đầu dùng `[&>ol-button>button]:w-full` có `!`
      // nên đè luôn `w-9` — đo ra nhóm icon dọc thành **40×36, mất tính
      // vuông**, trong khi trước đó đúng 36×36. Bỏ `!` thì `w-9` (đặc hiệu
      // hơn, cùng tầng) vẫn thắng, còn nút có chữ (không khai `w-*` nào) nhận
      // `w-full`.
      //
      // Hướng NGANG không áp: ở đó trục phụ là chiều cao, đã có `[&>*]:h-*`
      // của SIZE_CLASSES lo; ép bề rộng bằng nhau là sai hẳn thiết kế.
      ...(isVertical ? ['items-stretch', '[&>ol-button>button]:w-full'] : []),
      // Nhóm ngang KHÔNG được nở quá khung cha. Đo /button-group ở 360px:
      // nhóm 11 nút phân trang rộng 386px trong cha 306px — vượt 80px, tràn
      // ra ngoài thẻ demo.
      //
      // Không cho xuống dòng: `-space-x-px` gặp `flex-wrap` là hỏng bo góc
      // (BUG-004) — hàng thứ hai vẫn bị kéo âm 1px trong khi bo góc tính theo
      // `:first-child`/`:last-child` của CẢ nhóm. Cho cuộn ngang thay vào đó:
      // đo thử cả hai cách, cuộn giữ nguyên bề rộng nút (147/102/102) và bo
      // góc đúng, còn xuống dòng làm nhóm cao gấp đôi.
      //
      // Figma `ol-button-group` là `NO_WRAP` và không có trục Breakpoint —
      // thiết kế không quy định hành vi khi hẹp, nên đây là lựa chọn của mã,
      // ghi lại để lượt sau không tưởng là bỏ sót.
      // `max-w-full` cho CẢ HAI hướng; riêng hướng ngang thêm cuộn.
      // Nhóm dọc cũng tràn: đo /button-group ở 768px, nhóm `orientation="vertical"`
      // rộng 192px trong cha 130px và ra NGOÀI màn hình (right 773 > 768).
      // Với `max-w-full` nó về đúng 130px, bo góc giữ nguyên
      // (`12px 12px 0 0` / `0 0 12px 12px`), chiều cao không đổi, chữ không bị cắt.
      'max-w-full',
      ...(isVertical ? [] : ['overflow-x-auto']),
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

    // Bo góc: luật cho `_button` phải mang `!`, cùng lý do với SIZE_CLASSES ở
    // trên — `ol-button` tự dựng `rounded-md` trong `computed()` riêng, và
    // class trực tiếp trên phần tử THẮNG selector hậu duệ cùng độ đặc hiệu.
    //
    // Đo /buttons trước khi thêm `!`: nhóm đặt đúng `12px 0 0 12px` trên thẻ
    // `<ol-button>`, nhưng `<button>` bên trong vẫn `12px` bốn phía — cả ba
    // nút tròn đều, không ra hình nhóm liền như Figma `Tab button`.
    if (isVertical) {
      classes.push(
        '[&>*:first-child]:rounded-t-md [&>*:first-child]:rounded-b-none',
        '[&>*:first-child_button]:rounded-t-md! [&>*:first-child_button]:rounded-b-none!',
        '[&>*:last-child]:rounded-b-md [&>*:last-child]:rounded-t-none',
        '[&>*:last-child_button]:rounded-b-md! [&>*:last-child_button]:rounded-t-none!',
        '[&>*:not(:first-child):not(:last-child)]:rounded-none',
        '[&>*:not(:first-child):not(:last-child)_button]:rounded-none!',
        '[&>*:only-child]:rounded-md',
        '[&>*:only-child_button]:rounded-md!',
      );
    } else {
      classes.push(
        '[&>*:first-child]:rounded-s-md [&>*:first-child]:rounded-e-none',
        '[&>*:first-child_button]:rounded-s-md! [&>*:first-child_button]:rounded-e-none!',
        '[&>*:last-child]:rounded-e-md [&>*:last-child]:rounded-s-none',
        '[&>*:last-child_button]:rounded-e-md! [&>*:last-child_button]:rounded-s-none!',
        '[&>*:not(:first-child):not(:last-child)]:rounded-none',
        '[&>*:not(:first-child):not(:last-child)_button]:rounded-none!',
        '[&>*:only-child]:rounded-md',
        '[&>*:only-child_button]:rounded-md!',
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
