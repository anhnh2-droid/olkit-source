import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { OlSkeleton } from '@edmicro/olkit';
import type { ResumeTest } from '../../../../../data/api.types';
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
  imports: [ResumeTestCardComponent, OlSkeleton],
  template: `
    <section class="@container relative overflow-hidden rounded-lg bg-brand-soft">
      <img
        src="assets/images/onluyenv4/test-hero-pattern.svg"
        alt=""
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 h-full w-full object-cover object-right"
      />
      <div
        class="relative flex flex-col gap-5 p-5 @[720px]:flex-row @[720px]:items-center @[720px]:justify-between @[720px]:p-7"
      >
        <div class="min-w-0 @[720px]:max-w-sm">
          <p class="text-xs font-bold uppercase tracking-widest text-fg-brand">Kiểm tra</p>
          <h1 class="mt-2 text-2xl font-bold text-heading @[720px]:text-3xl">
            Đề thi sát cấu trúc
          </h1>
          <p class="mt-2 text-sm text-body">Hơn 8.000 đề kiểm tra từ các trường và Sở GD&amp;ĐT.</p>
        </div>

        @if (loading()) {
          <ol-skeleton
            type="custom"
            width="100%"
            height="200px"
            rounded="lg"
            class="flex @[720px]:w-80"
          />
        } @else if (resumeTest(); as test) {
          <app-resume-test-card
            class="block @[720px]:w-80 @[720px]:shrink-0"
            [test]="test"
            (resume)="resume.emit(test.testId)"
          />
        }
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestHeroComponent {
  readonly resumeTest = input<ResumeTest | null>(null);
  readonly loading = input<boolean>(false);
  /** Phát `testId` của đề đang làm. */
  readonly resume = output<string>();
}
