import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { ResumeTest } from '../../../../common/models/test.types';
import { ResumeTestCardComponent } from '../resume-test-card/resume-test-card.component';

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
 * Nền dùng token `bg-brand-soft` (#E3EAFF, tự lật ở chế độ tối) thay #DBEAFE
 * của Figma. Hoạ tiết là SVG xuất nguyên từ Figma (symbol `452:29141`), đã bỏ
 * lớp nền để token lo màu.
 *
 * Bố cục theo `@container`: dưới 720px bề ngang khối thì thẻ "Đề đang làm"
 * xuống dưới, rộng hết.
 */
@Component({
  selector: 'app-test-hero',
  standalone: true,
  imports: [ResumeTestCardComponent],
  templateUrl: './test-hero.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestHeroComponent {
  readonly resumeTest = input<ResumeTest | null>(null);
  /** Phát `testId` của đề đang làm. */
  readonly resume = output<string>();
}
