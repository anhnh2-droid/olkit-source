import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * Watermark mã học sinh chéo mờ trên nền trang thi — theo ảnh trang thi:
 * chữ "hs1" lặp theo lưới, nghiêng −30°, rất mờ, không chặn thao tác.
 *
 * Nền vẽ bằng SVG data URI lặp lại (không cần asset): `fill-opacity` 0.16
 * trên xám `#94a3b8` — chữ trang trí trong SVG, không phải token DS.
 * Khối cha phải `relative`; lớp này `absolute inset-0` phủ toàn khối.
 */
@Component({
  selector: 'app-exam-watermark',
  standalone: true,
  templateUrl: './exam-watermark.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExamWatermark {
  /** Chữ watermark — mặc định mã học sinh thi mẫu. */
  readonly text = input<string>('hs1');

  protected readonly backgroundImage = computed(() => {
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="260">` +
      `<text x="130" y="130" font-size="30" fill="#94a3b8" fill-opacity="0.16" ` +
      `text-anchor="middle" font-family="sans-serif" transform="rotate(-30 130 130)">${this.text()}</text></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  });
}
