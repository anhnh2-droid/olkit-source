import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TimelineComponent, TimelineItemComponent, IconComponent } from '@edmicro/olkit';
import { DocApiProperty, DocApiTableComponent } from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-timeline-doc',
  standalone: true,
  imports: [
    CommonModule,
    TimelineComponent,
    TimelineItemComponent,
    IconComponent,
    DocApiTableComponent,
  ],
  templateUrl: './timeline-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimelineDocComponent {
  readonly standardTimelineCode = `<div class="max-w-lg bg-white dark:bg-slate-900 p-6 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-sm">
  <ol-timeline>
    <ol-timeline-item date="08:00 - Hôm nay" title="Bắt đầu ca thi thử THPT Quốc Gia môn Toán" icon="pencil" theme="brand">
      <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Hoàn thành 50 câu trắc nghiệm trong 90 phút với điểm số 8.6/10.</p>
    </ol-timeline-item>
    <ol-timeline-item date="10:30 - Hôm nay" title="Giáo viên trả nhận xét bài tự luận" icon="chat" theme="green">
      <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Thầy Hoàng Long đã chấm xong phần Hình học không gian và đính kèm video chữa chi tiết.</p>
    </ol-timeline-item>
    <ol-timeline-item date="14:00 - Dự kiến" title="Tham gia phòng luyện thi trực tiếp (Live Quiz)" icon="bolt" theme="yellow">
      <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Đấu trường tri thức 100 học sinh toàn quốc.</p>
    </ol-timeline-item>
  </ol-timeline>
</div>`;

  readonly standardTimelineTs = `import { Component } from '@angular/core';
import { TimelineComponent, TimelineItemComponent, IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-timeline-demo',
  standalone: true,
  imports: [TimelineComponent, TimelineItemComponent, IconComponent],
  templateUrl: './timeline-demo.component.html'
})
export class TimelineDemoComponent {}`;

  readonly timelineApiProperties: DocApiProperty[] = [
    {
      name: 'date',
      type: 'input<string>',
      default: "''",
      description: 'Nhãn mốc thời gian hiển thị phía trên tiêu đề.',
    },
    {
      name: 'title',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề sự kiện của mốc thời gian.',
    },
    {
      name: 'icon',
      type: 'input<string>',
      default: "''",
      description: 'Tên icon hiển thị bên trong nút mốc tròn.',
    },
    {
      name: 'theme',
      type: "'brand' | 'green' | 'yellow' | 'red' | 'purple' | 'gray'",
      default: "'brand'",
      description: 'Màu sắc chủ đạo của nút mốc thời gian.',
    },
  ];
}
