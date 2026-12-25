import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlIcon } from '@edmicro/olkit-icons';
import { OlAvatar } from '@edmicro/olkit/avatar';

/**
 * Sáu màu CHUẨN (Figma `ol-badge` #1146:22250, trục `Theme`, 126 biến thể):
 * Gray · White · Brand · Danger · Warning · Success.
 *
 * `ghost` là màu THỨ BẢY, CHƯA CÓ TRONG FIGMA — thêm 2026-09-23 theo yêu cầu,
 * bê khuôn từ `ol-button` (nền trong suốt, chữ `text-heading`). Đừng gỡ khi
 * đối chiếu Figma thấy thừa; còn nợ vẽ biến thể `Theme=Ghost`.
 *
 * Năm giá trị cuối là BÍ DANH, `normalizedColor()` gập về sáu màu chuẩn.
 */
export type BadgeColor =
  | 'brand'
  | 'gray'
  | 'white'
  | 'danger'
  | 'warning'
  | 'success'
  | 'ghost'
  | 'default'
  | 'dark'
  | 'red'
  | 'yellow'
  | 'green';

/** @deprecated Tên cũ của `BadgeColor`. Giữ để không phá mã đang chạy. */
export type BadgeTheme = BadgeColor;

export type BadgeSize = 'xs' | 'sm' | 'lg';
export type BadgeShape = 'square' | 'pill';
/**
 * Figma `ol-badge` #1146:22250 trục `Type` = `Default | With avatar | With dot |
 * With loader | With secondary text` — **không có `icon`**. "Only icon" ở Figma
 * là một TRỤC RIÊNG (`Only icon = False|True`), không phải giá trị của `Type`.
 *
 * Template cũng không có nhánh nào cho `type="icon"`, và component đã có input
 * `leftIcon`/`rightIcon` riêng để gắn icon. Đã xoá.
 */
export type BadgeType = 'default' | 'dot' | 'avatar' | 'loader' | 'secondary';

@Component({
  selector: 'ol-badge',
  standalone: true,
  imports: [CommonModule, OlIcon, OlAvatar],
  templateUrl: './badge.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // KHÔNG có `min-w-0`: nó cho badge co xuống DƯỚI bề rộng nội dung ngay cả
    // khi cha còn chỗ trống, nên chữ bị `truncate` cắt oan. Đo /card ngày
    // 2026-09-15: badge "Master" rộng 51px trong khi chữ cần 40px mà chỉ được
    // 37px (đệm 6+6), cha vẫn thừa 8px — hiện ra "Maste…". Gỡ đi thì badge
    // 53,9px và chữ đủ 40px.
    //
    // `max-w-full` một mình đã đủ chặn tràn: thử khung 60px với chữ dài, có
    // hay không có `min-w-0` badge đều dừng đúng 60px.
    class: 'inline-flex align-middle max-w-full',
  },
})
export class OlBadge {
  /**
   * Màu ngữ nghĩa của nhãn. Tên `color` cho khớp `ol-button` và 9 component
   * khác trong thư viện — badge từng là chỗ duy nhất gọi trục này là `theme`.
   */
  readonly color = input<BadgeColor>('gray');

  /**
   * Có vẽ viền không. Tắt thì giữ nguyên nền và màu chữ của `color`.
   *
   * Viền là thuộc tính ĐỘC LẬP với màu, nên tách thành input riêng thay vì
   * thêm giá trị vào `BadgeColor`: làm thành màu thì muốn "brand không viền"
   * và "danger không viền" phải nhân đôi cả bảng 12 màu thành 24.
   *
   * Khác `color="ghost"`: ghost bỏ CẢ nền lẫn viền và ép chữ về `text-heading`
   * — nó là một màu. `[bordered]="false"` chỉ bỏ viền.
   *
   * Class `border` VẪN giữ (đổi thành `border-transparent`) chứ không bỏ hẳn:
   * badge tính chiều cao theo hộp viền, bỏ đi là badge không viền thấp hơn
   * badge thường đúng 2px khi đặt cạnh nhau. Cùng lý do với `ghost`.
   */
  readonly bordered = input<boolean>(true);

  /**
   * @deprecated Dùng `color`.
   *
   * Bản cũ hoà giải hai input bằng cách SO VỚI GIÁ TRỊ MẶC ĐỊNH — `theme`
   * thắng trừ khi nó bằng `'gray'` — nên `[color]="'brand'"` kèm
   * `theme="danger"` thì `color` bị nuốt im lặng, không gì báo lỗi.
   *
   * Nay: cái nào được TRUYỀN thì thắng. Chuỗi rỗng là "không truyền".
   */
  readonly theme = input<BadgeColor | ''>('');
  readonly size = input<BadgeSize>('sm');
  readonly shape = input<BadgeShape>('square');
  readonly rounded = input<boolean>(false); // alias for shape === 'pill'
  readonly type = input<BadgeType>('default');

  readonly dot = input<boolean>(false);
  readonly leftIcon = input<string | null>(null);
  readonly rightIcon = input<string | null>(null);
  readonly avatar = input<string | null>(null);
  readonly avatarText = input<string | null>(null);
  readonly secondaryText = input<string | null>(null);
  readonly loading = input<boolean>(false);
  readonly removable = input<boolean>(false);
  readonly href = input<string | null>(null);

  readonly dismiss = output<MouseEvent>();

  readonly normalizedColor = computed<string>(() => {
    // Bí danh `theme` mặc định là chuỗi RỖNG, khác `color` mặc định `'gray'`:
    // nhờ vậy "không truyền" phân biệt được với "truyền đúng giá trị mặc
    // định", nên không cần so giá trị như bản cũ.
    //
    // Vẫn chặn `undefined`: playground bind `$any(pgState()['color'])` mà
    // `pgState` thiếu khoá thì `.toLowerCase()` nổ lúc tải trang (BUG-009).
    const raw = ((this.theme() ?? '') || (this.color() ?? '') || 'gray').toLowerCase();
    switch (raw) {
      case 'red':
        return 'danger';
      case 'green':
        return 'success';
      case 'yellow':
        return 'warning';
      case 'default':
        return 'brand';
      case 'dark':
        return 'gray';
      default:
        return raw;
    }
  });

  readonly isPill = computed<boolean>(() => {
    return this.shape() === 'pill' || this.rounded();
  });

  readonly badgeClasses = computed(() => {
    const t = this.normalizedColor();
    const s = this.size();
    const isPill = this.isPill();

    const classes: string[] = [
      'inline-flex',
      'items-center',
      'justify-center',
      'font-medium',
      'border',
      /*
       * KHÔNG dùng `leading-none` (line-height: 1). Chữ cỡ 12px cần ~16px mới
       * chứa đủ cả phần trên và phần DƯỚI đường cơ sở; line-height bằng đúng
       * font-size thì đuôi các chữ g, y, p bị cắt — và `truncate` ở thẻ chữ có
       * `overflow: hidden` nên cắt thật, không chỉ tràn.
       *
       * Figma `ol-badge` quy định line-height RỜI khỏi font-size:
       *   Size=sm  font 12 -> line-height 16
       *   Size=lg  font 14 -> line-height 20
       * Token `text-xs`/`text-sm` đã mang sẵn đúng hai cặp đó
       * (`--text-xs--line-height` = 1/0.75 = 16px), nên chỉ cần BỎ
       * `leading-none` là khớp Figma, không phải khai thêm gì.
       */
      'select-none',
      'whitespace-nowrap',
      'max-w-full',
      'min-w-0',
      // Nút gỡ có vùng chạm tràn ra ngoài thẻ; chữ đã tự cắt ở thẻ `truncate` bên trong.
      ...(this.removable() ? [] : ['overflow-hidden']),
    ];

    // Bo góc: Figma ol-badge dùng 6px, tức --radius-sm. Trước đây dùng
    // rounded-md (12px) — comment cũ ghi nhầm "6px = rounded-md".
    if (isPill) {
      classes.push('rounded-full');
    } else {
      classes.push('rounded-sm');
    }

    /*
     * Thang cỡ. Figma `ol-badge` trục Size = `sm | lg` (đọc 2026-09-15,
     * 84 biến thể): sm cao 20px, lg cao 28px — cách nhau 8px.
     *
     * `xs` cao 16px, chữ 10px. Trước đây nó khai trong union mà KHÔNG có
     * nhánh nào xử lý — truyền vào rơi thẳng xuống `else` và render y hệt
     * `sm`, tức 63 lượt docs đang gọi một cỡ không tồn tại.
     *
     * Nay đã vẽ thêm 42 biến thể `Size=xs` vào Figma (2026-09-15) nên trục
     * Size là `sm | lg | xs`, và `xs` có nguồn thiết kế thật.
     */
    switch (s) {
      case 'lg':
        classes.push('text-sm', 'py-1', 'px-1.5', 'gap-1.5', 'h-7');
        break;
      case 'xs':
        classes.push('text-[10px]', 'py-0', 'px-1', 'gap-0.5', 'h-4');
        break;
      default:
        classes.push('text-xs', 'py-0.5', 'px-1.5', 'gap-1', 'h-5');
        break;
    }

    // Themes (Exact Figma color codes)
    switch (t) {
      case 'brand':
        classes.push('bg-brand-softer', 'border-brand-subtle', 'text-fg-brand-strong');
        break;
      case 'danger':
        classes.push('bg-danger-soft', 'border-danger-subtle', 'text-fg-danger-strong');
        break;
      case 'warning':
        classes.push('bg-warning-soft', 'border-warning-subtle', 'text-fg-warning');
        break;
      case 'success':
        classes.push('bg-success-soft', 'border-success-subtle', 'text-fg-success-strong');
        break;
      case 'white':
        classes.push('bg-neutral-primary-soft', 'border-default', 'text-heading');
        break;
      // CHƯA CÓ TRONG FIGMA (thêm 2026-09-23) — khuôn lấy từ `ol-button`
      // case 'ghost'. Giữ `border-transparent` chứ không bỏ hẳn `border`:
      // badge khai `'border'` cứng ở trên, bỏ đi là ghost thấp hơn badge
      // thường đúng 2px.
      case 'ghost':
        classes.push('bg-transparent', 'border-transparent', 'text-heading');
        break;
      case 'gray':
      default:
        // Figma Theme=Gray: nền bg-neutral-secondary, viền border-default-medium
        classes.push('bg-neutral-secondary', 'border-default-medium', 'text-heading');
        break;
    }

    /*
     * `[bordered]="false"` — bỏ viền, GIỮ nền và màu chữ.
     *
     * Phải LỌC class viền của màu ra rồi mới thêm `border-transparent`: hai
     * class viền cùng lúc thì trình duyệt chọn theo thứ tự luật trong file CSS
     * chứ không theo thứ tự đẩy vào mảng, nên kết quả đổi theo bản build.
     *
     * `border` (độ dày) vẫn giữ — xem chú thích ở input `bordered`.
     */
    if (!this.bordered()) {
      for (let i = classes.length - 1; i >= 0; i--) {
        if (classes[i].startsWith('border-')) classes.splice(i, 1);
      }
      classes.push('border-transparent');
    }

    return classes.join(' ');
  });

  /**
   * Chấm tròn của Type=With dot. Figma bind cho chấm ĐÚNG token màu chữ của
   * theme đó (không phải một thang màu riêng) — trừ Success là ngoại lệ dùng
   * bg-success-strong. Chấm cần kênh NỀN nên viết `bg-fg-*`: class đó lấy
   * biến `--text-*` qua `--color-fg-*`, đúng giá trị Figma bind.
   */
  readonly dotClasses = computed(() => {
    const t = this.normalizedColor();
    switch (t) {
      case 'brand':
        return 'bg-fg-brand-strong';
      case 'danger':
        return 'bg-fg-danger-strong';
      case 'warning':
        return 'bg-fg-warning';
      case 'success':
        return 'bg-success-strong';
      case 'white':
      case 'gray':
      case 'ghost':
      default:
        return 'bg-heading';
    }
  });

  onDismiss(event: MouseEvent): void {
    event.stopPropagation();
    this.dismiss.emit(event);
  }
}
