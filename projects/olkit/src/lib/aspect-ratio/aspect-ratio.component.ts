import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * Giữ khung nội dung theo một tỉ lệ cố định — ảnh, video nhúng, bản đồ.
 *
 * Chưa có node Figma. Dùng thuộc tính CSS `aspect-ratio` chứ không dùng mẹo
 * `padding-bottom` phần trăm: mẹo đó cần một lớp bọc tuyệt đối, còn thuộc tính
 * thật thì mọi trình duyệt hiện hành đều hiểu.
 *
 * Biến thể `*:` của Tailwind v4 ép mọi con lấp đầy khung, nên nơi gọi chỉ việc
 * đặt `<img>` vào là xong, không phải nhớ thêm class.
 *
 * Lưu ý khi viết test: jsdom KHÔNG hiểu thuộc tính `aspect-ratio` — nó nuốt
 * luôn, `style.aspectRatio` trả chuỗi rỗng với mọi giá trị (đã đo, đối chứng
 * dương `width` thì giữ được). Vì thế `ratioStyle` được tách ra thành computed
 * để spec khoá được giá trị; còn hình học thật phải nghiệm thu trên trình
 * duyệt. Đừng "sửa" spec thành đọc DOM rồi tưởng là nó xanh.
 */
@Component({
  selector: 'ol-aspect-ratio',
  standalone: true,
  template: `
    <div
      class="w-full overflow-hidden *:h-full *:w-full *:object-cover"
      [style.aspect-ratio]="ratioStyle()"
    >
      <ng-content />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AspectRatioComponent {
  /** Rộng chia cao. Mặc định 16/9. */
  readonly ratio = input<number>(16 / 9);

  /** Giá trị đổ vào CSS. Tách riêng để spec khoá được — xem chú thích lớp. */
  readonly ratioStyle = computed(() => String(this.ratio()));
}
