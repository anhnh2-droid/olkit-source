import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type OlFrameSpacing = 'xs' | 'sm' | 'base' | 'lg';
export type OlFrameRounded = 'sm' | 'md' | 'lg' | 'xl';
export type OlFrameVariant = 'default' | 'ghost';

/**
 * Khung bọc nhiều mảng nội dung, khoảng cách đều nhau.
 *
 * Chưa có node Figma — dựng theo design system.
 *
 * ## Vì sao KHÔNG dùng `ol-card` cho việc này
 *
 * `ol-card` là MỘT thẻ nội dung: có ảnh bìa, có `href`, có trạng thái chọn.
 * Còn đây là cái khung xếp NHIỀU mảng cạnh nhau với khoảng cách đều — như cột
 * thiết lập, bảng điều khiển, hay danh sách nhóm. Lồng nhiều `ol-card` vào một
 * `div` rồi tự đặt `space-y-*` cũng ra kết quả, nhưng mỗi nơi dùng lại chọn
 * một khoảng cách khác và trang trông lộn xộn.
 *
 * ## `stacked` bỏ viền giữa, không phải bỏ viền hết
 *
 * Xếp chồng thì các mảng dính thành một khối liền, chỉ còn một viền ngoài và
 * kẻ ngăn mảnh ở giữa — giống `ol-list-group`. Tách rời thì mỗi mảng là một
 * thẻ riêng có viền đủ bốn cạnh.
 *
 * Làm bằng `divide-y` cộng `overflow-hidden` trên khung, KHÔNG bằng
 * `[&>*:not(:last-child)]:border-b`: biến thể `:last-child` trong chuỗi class
 * của component con sẽ khớp MỌI thể hiện của con đó, kể cả khi nó là con duy
 * nhất ở nơi khác — lỗi đã gặp trong repo này.
 *
 * ## `ghost` bỏ nền và viền, giữ khoảng cách
 *
 * Dùng khi khung nằm trong một thẻ đã có viền rồi — hai lớp viền lồng nhau
 * trông như lỗi hiển thị.
 */
@Component({
  selector: 'ol-frame',
  standalone: true,
  template: `
    <div [class]="frameClasses()">
      <ng-content />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class OlFrame {
  readonly spacing = input<OlFrameSpacing>('base');
  readonly rounded = input<OlFrameRounded>('lg');
  readonly variant = input<OlFrameVariant>('default');

  /** Dính các mảng thành một khối liền, chỉ còn kẻ ngăn ở giữa. */
  readonly stacked = input<boolean>(false);

  /** Xếp ngang thay vì dọc. Khoảng cách và kẻ ngăn đổi trục theo. */
  readonly horizontal = input<boolean>(false);

  protected readonly frameClasses = computed(() => {
    const isRow = this.horizontal();
    const stacked = this.stacked();

    const gap = {
      xs: isRow ? 'gap-x-1' : 'gap-y-1',
      sm: isRow ? 'gap-x-2' : 'gap-y-2',
      base: isRow ? 'gap-x-4' : 'gap-y-4',
      lg: isRow ? 'gap-x-6' : 'gap-y-6',
    }[this.spacing()];

    const radius = { sm: 'rounded-sm', md: 'rounded-md', lg: 'rounded-lg', xl: 'rounded-xl' }[
      this.rounded()
    ];

    const direction = isRow ? 'flex-row' : 'flex-col';

    // Xếp chồng: bỏ khoảng cách, thay bằng kẻ ngăn. `overflow-hidden` để con
    // ở hai đầu không đè ra ngoài góc bo của khung.
    const body = stacked
      ? `${isRow ? 'divide-x' : 'divide-y'} divide-default overflow-hidden`
      : gap;

    const shell =
      this.variant() === 'ghost'
        ? ''
        : stacked
          ? `border border-default bg-neutral-primary ${radius}`
          : '';

    // Tách rời + không ghost: viền nằm ở TỪNG mảng, không ở khung — nên khung
    // chỉ lo khoảng cách. Nơi dùng đặt `ol-card` hoặc thẻ có viền riêng vào.
    return `flex ${direction} ${body} ${shell}`.replace(/\s+/g, ' ').trim();
  });
}
