import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlButton } from '@edmicro/olkit/button';
import { OlSkeleton } from '@edmicro/olkit/skeleton';
import { OlTimeline, OlTimelineItem } from '@edmicro/olkit/timeline';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_clock, lucide_info } from '@edmicro/olkit-icons/lucide';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';

export interface TimelineEvent {
  date: string;
  title: string;
  description: string;
  icon: string;
  theme: 'brand' | 'green' | 'yellow' | 'red' | 'purple' | 'gray';
}

@Component({
  selector: 'app-timeline-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlTimeline,
    OlTimelineItem,
    OlIcon,
    OlBadge,
    OlButton,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocWhenToUseComponent,
    OlSkeleton,
  ],
  templateUrl: './timeline-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_clock, lucide_info })],
})
export class TimelineDocComponent {
  // Data mẫu cho vertical timeline (học tập theo ngày)
  readonly studyTimeline = signal<TimelineEvent[]>([
    {
      date: '08:00 - Hôm nay',
      title: 'Bắt đầu ca thi thử THPT Quốc Gia môn Toán',
      description: 'Hoàn thành 50 câu trắc nghiệm trong 90 phút với điểm số 8.6/10.',
      icon: 'pencil',
      theme: 'brand',
    },
    {
      date: '10:30 - Hôm nay',
      title: 'Giáo viên trả nhận xét bài tập tự luận',
      description:
        'Thầy Hoàng Long đã chấm xong phần Hình học không gian và đính kèm video chữa chi tiết.',
      icon: 'chat',
      theme: 'green',
    },
    {
      date: '14:00 - Dự kiến',
      title: 'Tham gia phòng luyện thi trực tiếp (Live Quiz)',
      description: 'Đấu trường tri thức 100 học sinh toàn quốc.',
      icon: 'cloud-bolt',
      theme: 'yellow',
    },
  ]);

  // Data mẫu cho roadmap timeline
  readonly roadmapMilestones = signal<TimelineEvent[]>([
    {
      date: 'Giai đoạn 1',
      title: 'Tổng ôn kiến thức SGK 12',
      description: 'Nắm vững lý thuyết trọng tâm 12 chương',
      icon: 'book-open',
      theme: 'green',
    },
    {
      date: 'Giai đoạn 2',
      title: 'Luyện 50 đề thi thử chuẩn',
      description: 'Cọ xát với ma trận đề minh họa của Bộ GD&ĐT',
      icon: 'pencil',
      theme: 'brand',
    },
    {
      date: 'Giai đoạn 3',
      title: 'Rèn luyện tốc độ & Bẫy câu hỏi',
      description: 'Tối ưu thời gian làm bài trắc nghiệm dưới 90 phút',
      icon: 'cloud-bolt',
      theme: 'yellow',
    },
    {
      date: 'Giai đoạn 4',
      title: 'Kỳ thi THPT Quốc Gia 2026',
      description: 'Tự tin đạt điểm 9+ các môn khối xét tuyển',
      icon: 'medal-star',
      theme: 'red',
    },
  ]);

  readonly isLoading = signal<boolean>(false);

  // Code examples
  readonly verticalTimelineCode = `<div class="max-w-lg bg-neutral-primary p-6 rounded-lg border border-default shadow-sm">
  <ol-timeline>
    <ol-timeline-item date="08:00 - Hôm nay" title="Bắt đầu ca thi thử THPT Quốc Gia môn Toán">
      <p class="text-xs text-body-subtle mt-1">
        Hoàn thành 50 câu trắc nghiệm trong 90 phút với điểm số 8.6/10.
      </p>
    </ol-timeline-item>

    <ol-timeline-item date="10:30 - Hôm nay" title="Giáo viên trả nhận xét bài tập tự luận">
      <p class="text-xs text-body-subtle mt-1">
        Thầy Hoàng Long đã chấm xong phần Hình học không gian và đính kèm video chữa chi tiết.
      </p>
    </ol-timeline-item>

    <ol-timeline-item date="14:00 - Dự kiến" title="Tham gia phòng luyện thi trực tiếp (Live Quiz)">
      <p class="text-xs text-body-subtle mt-1">
        Đấu trường tri thức 100 học sinh toàn quốc.
      </p>
    </ol-timeline-item>
  </ol-timeline>
</div>`;

  readonly verticalTimelineTs = `import { Component } from '@angular/core';
import { OlTimeline, OlTimelineItem } from '@edmicro/olkit/timeline';

@Component({
  selector: 'app-timeline-demo',
  standalone: true,
  imports: [OlTimeline, OlTimelineItem],
  templateUrl: './timeline-demo.component.html'
})
export class TimelineDemoComponent {}`;

  readonly roadmapTimelineCode = `<div class="max-w-lg bg-neutral-primary p-6 rounded-lg border border-default shadow-sm">
  <ol-timeline>
    @for (item of roadmapMilestones(); track item.title) {
      <ol-timeline-item [date]="item.date" [title]="item.title">
        <p class="text-xs text-body-subtle mt-1">{{ item.description }}</p>
      </ol-timeline-item>
    }
  </ol-timeline>
</div>`;

  readonly roadmapTimelineTs = `import { Component, signal } from '@angular/core';
import { OlTimeline, OlTimelineItem } from '@edmicro/olkit/timeline';

@Component({
  selector: 'app-roadmap-timeline-demo',
  standalone: true,
  imports: [OlTimeline, OlTimelineItem],
  templateUrl: './roadmap-timeline-demo.component.html'
})
export class RoadmapTimelineDemoComponent {
  readonly roadmapMilestones = signal([
    { date: 'Giai đoạn 1', title: 'Tổng ôn kiến thức SGK 12', description: 'Nắm vững lý thuyết 12 chương' },
    { date: 'Giai đoạn 2', title: 'Luyện 50 đề thi thử chuẩn', description: 'Cọ xát với ma trận đề minh họa' },
    { date: 'Giai đoạn 3', title: 'Rèn luyện tốc độ & Bẫy đề', description: 'Tối ưu thời gian dưới 90 phút' },
    { date: 'Giai đoạn 4', title: 'Kỳ thi THPT Quốc Gia 2026', description: 'Tự tin đạt điểm 9+ khối thi' },
  ]);
}`;

  readonly submissionHistoryCode = `<div class="max-w-xl bg-neutral-primary p-6 rounded-lg border border-default shadow-sm">
  <ol-timeline>
    <ol-timeline-item date="2 ngày trước" title="Đề thi thử THPT môn Toán - Đề số 04">
      <div class="mt-2 p-3 rounded-md bg-neutral-secondary border border-default">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-semibold text-body">Kết quả bài làm</span>
          <ol-badge color="green" size="xs">8.6 / 10 điểm</ol-badge>
        </div>
        <div class="grid grid-cols-3 gap-2 text-center text-2xs py-1">
          <div><span class="font-bold text-fg-success">43 câu</span> Đúng</div>
          <div><span class="font-bold text-fg-danger">5 câu</span> Sai</div>
          <div><span class="font-bold text-body-subtle">2 câu</span> Bỏ qua</div>
        </div>
        <ol-button color="brand" size="xs" class="mt-2 w-full">Xem chi tiết bài giải</ol-button>
      </div>
    </ol-timeline-item>

    <ol-timeline-item date="5 ngày trước" title="Chuyên đề Hình học không gian - Khối đa diện">
      <p class="text-xs text-body-subtle mt-1">Đã hoàn thành 20/20 câu trắc nghiệm luyện tập.</p>
    </ol-timeline-item>
  </ol-timeline>
</div>`;

  readonly submissionHistoryTs = `import { Component } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge'
import { OlButton } from '@edmicro/olkit/button'
import { OlTimeline, OlTimelineItem } from '@edmicro/olkit/timeline';

@Component({
  selector: 'app-submission-timeline-demo',
  standalone: true,
  imports: [OlTimeline, OlTimelineItem, OlBadge, OlButton],
  templateUrl: './submission-timeline-demo.component.html'
})
export class SubmissionTimelineDemoComponent {}`;

  readonly emptyStateCode = `<!-- Trạng thái RỖNG -->
<div class="max-w-lg bg-neutral-primary p-10 rounded-lg border border-default shadow-sm text-center">
  <div class="w-14 h-14 mb-3 mx-auto rounded-full bg-neutral-tertiary flex items-center justify-center">
    <ol-icon name="clock" size="base" class="text-fg-disabled"></ol-icon>
  </div>
  <h3 class="text-base font-bold text-heading mb-1">Chưa có hoạt động nào</h3>
  <p class="text-xs text-body-subtle mb-4">
    Lịch sử học tập và nộp bài thi của bạn sẽ hiển thị ở đây.
  </p>
  <ol-button color="brand" size="sm">Bắt đầu luyện đề ngay</ol-button>
</div>

<!-- Trạng thái ĐANG TẢI -->
<!-- Khung chờ: dùng thẻ ol-skeleton, KHÔNG dựng div + animate-pulse.
     Component có sẵn role="status" + aria-busy nên trình đọc màn hình biết
     nội dung đang tải; khối div thô thì im lặng. -->
<div class="space-y-4 p-6 bg-neutral-primary rounded-lg border border-default">
  <ol-skeleton type="text" width="6rem" height="0.75rem" />
  <ol-skeleton type="text" width="75%" height="1rem" />
  <ol-skeleton type="card" width="100%" height="4rem" rounded="md" />
</div>`;

  readonly emptyStateTs = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;
import { lucide_clock, lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-timeline-empty-demo',
  standalone: true,
  imports: [OlIcon, OlButton],
  templateUrl: './timeline-empty-demo.component.html'
})
export class TimelineEmptyDemoComponent {}`;

  // `skeletonStateCode` đã GỘP vào `emptyStateCode`: demo dựng CẢ HAI trạng thái
  // (rỗng + đang tải) nhưng `doc-example` nhận đúng MỘT `htmlCode`, nên
  // tách hai chuỗi thì nửa "đang tải" không bao giờ hiện cho người đọc.

  // API Tables
  readonly timelineComponentApiProperties: DocApiProperty[] = [
    {
      name: 'ng-content',
      type: 'Template Slot',
      default: '-',
      description: 'Chứa danh sách các thẻ <ol-timeline-item>.',
    },
  ];

  readonly timelineItemApiProperties: DocApiProperty[] = [
    {
      name: 'headingLevel',
      type: 'input<1 | 2 | 3 | 4 | 5 | 6>',
      default: '3',
      description: 'Bậc thẻ tiêu đề (h1–h6), để trang không bị nhảy bậc hay lặp <h1>.',
    },
    {
      name: 'date',
      type: 'input<string>',
      default: "''",
      description: 'Nhãn mốc thời gian hiển thị phía trên hoặc bên cạnh tiêu đề.',
    },
    {
      name: 'title',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề sự kiện của mốc thời gian.',
    },
  ];

  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'title', type: 'text', value: 'Nộp bài tập tuần 3', default: '' },
    { name: 'date', type: 'text', value: '12/09/2026', default: '' },
    { name: 'headingLevel', type: 'text', value: '', default: '' },
  ];

  /**
   * Suy từ `playgroundControls`, KHÔNG viết tay: hai danh sách lệch nhau thì
   * khoá thiếu ra `undefined`, và binding `$any(...)` trong template đẩy
   * `undefined` ĐÈ MẤT giá trị mặc định của input — Angular chỉ dùng default
   * khi input KHÔNG được bind. Xem BUG-009.
   */
  readonly pgState = signal<Record<string, string | number | boolean>>(
    Object.fromEntries(this.playgroundControls.map((c) => [c.name, c.value])),
  );
}
