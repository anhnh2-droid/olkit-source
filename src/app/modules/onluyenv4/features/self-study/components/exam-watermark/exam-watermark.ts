import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * Watermark mã học sinh chéo mờ trên nền trang thi — theo thiết kế Stitch
 * SC02 (Q20, chốt quyết định F12): chữ "hs1" lặp theo lưới 220×140,
 * nghiêng −25°, fill `#101828` opacity 0.05 — rất mờ, chỉ thấy ở khoảng
 * trống, không chặn thao tác.
 *
 * Nền vẽ bằng SVG data URI lặp lại (không cần asset). Khối cha phải
 * `relative`; lớp này `absolute inset-0` phủ toàn khối.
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
      `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="140">` +
      `<text x="110" y="70" font-size="22" font-weight="700" fill="#101828" fill-opacity="0.05" ` +
      `text-anchor="middle" font-family="sans-serif" transform="rotate(-25 110 70)">${this.text()}</text></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  });
}
