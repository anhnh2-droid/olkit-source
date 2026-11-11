import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { ResumeTest } from '../../../../../shared/models/test.types';
import { ResumeTestCard } from '../resume-test-card/resume-test-card';

/**
 * Hero màn Kiểm tra — Figma `458:35094`.
 *
 * ## Vì sao khung là `section` chứ không `ol-card`
 *
 * Hero cần nền màu brand nhạt và hoạ tiết. `ol-card` giữ nền ở thẻ BÊN TRONG
 * (`bg-neutral-primary`) nên không đổi được; `ol-jumbotron` là khối căn giữa
 * kiểu trang giới thiệu, không có bố cục hai cột. Khung chỉ là nền; mọi phần
 * tử bên trong vẫn là component olkit.
 *
 * Nền đúng màu Figma trong ảnh user gửi (`#DBEAFE`); token `bg-brand-soft`
 * (#E3EAFF) trước đây chỉ là xấp xỉ. Chế độ tối giữ `dark:bg-brand-soft`
 * (brand-900) để chữ sáng vẫn đọc được. Hoạ tiết là SVG xuất nguyên từ Figma
 * (symbol `452:29141`), đã bỏ lớp nền.
 *
 * Bố cục theo `@container`: dưới 720px bề ngang khối thì thẻ "Đề đang làm"
 * xuống dưới, rộng hết.
 *
 * Không có bài đang làm thì mascot (`assets/images/onluyenv4/test-hero-mascot.svg`,
 * file user gửi 2026-11-03, khác `mascot-owl.svg` của home hero) hiện thay chỗ
 * card, cùng slot w-80 ở màn rộng; hoạt hoạ nhấp nhô trong `test-hero.css`.
 */
@Component({
  selector: 'app-test-hero',
  standalone: true,
  imports: [ResumeTestCard],
  templateUrl: './test-hero.html',
  styleUrl: './test-hero.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestHero {
  readonly resumeTest = input<ResumeTest | null>(null);
  /** Phát `testId` của đề đang làm. */
  readonly resume = output<string>();
}
