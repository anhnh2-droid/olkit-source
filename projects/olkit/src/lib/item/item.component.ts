import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { OlIcon } from '../icon/icon.component';

export type OlItemSize = 'sm' | 'base' | 'lg';
export type OlItemAlign = 'start' | 'center';

/**
 * Một dòng nội dung: phần dẫn đầu · tiêu đề + mô tả · phần hành động.
 *
 * Chưa có node Figma — dựng theo design system, lấy khoảng cách và cỡ chữ từ
 * `ol-checkbox-radio-form` (component gần nhất đang có cấu trúc này).
 *
 * ## Vì sao KHÔNG mở rộng `ol-list-group-item`
 *
 * Cái đó là `<li>` và phải nằm trong `<ul>` của `ol-list-group` — HTML quy
 * định vậy. Còn dòng nội dung thì hay đứng một mình trong thẻ, trong ngăn kéo,
 * hay trong kết quả tìm kiếm. Nhồi cấu trúc vào `<li>` là buộc mọi nơi dùng
 * phải bọc thêm `<ul>` không có ý nghĩa ngữ nghĩa nào.
 *
 * Hai component dùng chung cách xếp; `ol-item` lo phần bên trong, đặt ở đâu là
 * việc của nơi gọi.
 *
 * ## Ba khe, KHÔNG phải ba input
 *
 * `[lead]` và `[actions]` là khe cắm chứ không phải input nhận tên icon: phần
 * dẫn đầu có thể là icon, avatar, ảnh bìa hay số thứ tự; phần hành động có thể
 * là nút, huy hiệu, hay một dòng chữ. Nhận tên icon thì mỗi lần cần thứ khác
 * lại phải thêm một input.
 *
 * Riêng `icon` giữ lại làm lối tắt cho ca hay gặp nhất. Nó nằm TRONG cùng khe
 * `[lead]`, sau nội dung chiếu — nơi gọi truyền cả hai thì có hai phần dẫn đầu
 * cạnh nhau, nhưng đó là ca hiếm và không đáng thêm selector CSS để chặn.
 */
@Component({
  selector: 'ol-item',
  standalone: true,
  imports: [OlIcon, NgTemplateOutlet],
  templateUrl: './item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class OlItem {
  readonly title = input<string>('');
  readonly description = input<string>('');

  /** Lối tắt cho phần dẫn đầu dạng icon. Khe `[lead]` đè lên nó. */
  readonly icon = input<string>('');

  readonly size = input<OlItemSize>('base');

  /**
   * Căn phần dẫn đầu và hành động theo chiều dọc.
   *
   * `start` khi mô tả dài hai ba dòng — icon căn giữa một khối cao trông như
   * trôi lơ lửng. `center` khi chỉ có tiêu đề.
   */
  readonly align = input<OlItemAlign>('center');

  /** Bấm được: thêm hiệu ứng hover và con trỏ tay, phát `itemClick`. */
  readonly interactive = input<boolean>(false);

  readonly disabled = input<boolean>(false);

  /** Biến cả dòng thành liên kết. Bỏ qua khi `disabled`. */
  readonly href = input<string | null>(null);

  readonly itemClick = output<MouseEvent>();

  /**
   * Enter và Space kích hoạt dòng `interactive`, như một `<button>` thật.
   *
   * Dùng `(keydown)` trần rồi tự lọc phím, KHÔNG `(keydown.enter)`: hai
   * listener khác kiểu sự kiện trên cùng một thẻ thì Angular suy `$event` theo
   * cái đầu — `(click)` đứng trước nên `$event` thành `MouseEvent` và TS báo
   * lỗi ở dòng `keydown`.
   *
   * `preventDefault` cho Space, nếu không trang cuộn xuống một màn cùng lúc.
   */
  protected onKeyActivate(event: KeyboardEvent): void {
    if (this.disabled() || !this.interactive()) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    this.itemClick.emit(new MouseEvent('click'));
  }

  protected onClick(event: MouseEvent): void {
    if (this.disabled()) {
      event.preventDefault();
      return;
    }
    if (this.interactive() || this.href()) this.itemClick.emit(event);
  }

  protected readonly rootClasses = computed(() => {
    const pad = { sm: 'px-3 py-2 gap-2.5', base: 'px-4 py-3 gap-3', lg: 'px-5 py-4 gap-4' }[
      this.size()
    ];
    const align = this.align() === 'start' ? 'items-start' : 'items-center';

    // Gom vào MỘT chuỗi qua ba-ngôi thay vì nhiều `[class.x]` rời: hai class
    // cùng thuộc tính thì trình duyệt chọn theo thứ tự luật trong file CSS chứ
    // không theo thứ tự viết.
    const state = this.disabled()
      ? 'opacity-50 cursor-not-allowed'
      : this.interactive() || this.href()
        ? 'cursor-pointer hover:bg-neutral-secondary transition-colors'
        : '';

    return `flex w-full ${align} ${pad} ${state}`;
  });

  protected readonly titleClasses = computed(
    () =>
      `font-semibold text-heading ${{ sm: 'text-xs', base: 'text-sm', lg: 'text-base' }[this.size()]}`,
  );

  protected readonly descriptionClasses = computed(
    () =>
      `text-body-subtle ${{ sm: 'text-2xs', base: 'text-xs', lg: 'text-sm' }[this.size()]}`,
  );

  /** Cỡ icon lối tắt, theo cỡ dòng. */
  protected readonly iconSize = computed(
    () => ({ sm: 16, base: 20, lg: 24 })[this.size()],
  );
}
