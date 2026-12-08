import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlAccordion, OlAccordionItem } from '@edmicro/olkit/accordion';
import { OlButton } from '@edmicro/olkit/button';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_info } from '@edmicro/olkit-icons/lucide';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiEvent,
  DocApiMethod,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-accordion-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlAccordion,
    OlAccordionItem,
    OlButton,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocWhenToUseComponent,
    OlIcon,
  ],
  templateUrl: './accordion-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info })],
})
export class AccordionDocComponent {
  // ── Sự kiện bung/thu — tải nội dung lười ─────────────────────────
  readonly subjects = [
    { id: 'toan', name: 'Toán 12' },
    { id: 'van', name: 'Ngữ văn 12' },
    { id: 'anh', name: 'Tiếng Anh 12' },
  ];
  readonly loadedSubjects = signal<Record<string, string>>({});
  readonly accordionClosed = signal<number>(0);
  readonly loadedCount = computed(() => Object.keys(this.loadedSubjects()).length);

  /**
   * Tải danh sách bài khi mục được bung.
   *
   * Cờ chặn là chính `loadedSubjects()[id]` — đã có dữ liệu thì thôi. Không có
   * nó thì mỗi lần bung lại gọi lại, và nội dung nhấp nháy "Đang tải…" dù đã
   * có sẵn.
   */
  loadSubject(id: string): void {
    if (this.loadedSubjects()[id]) return;
    setTimeout(() => {
      const lessonCount = { toan: 42, van: 35, anh: 28 }[id] ?? 0;
      this.loadedSubjects.update((m) => ({
        ...m,
        [id]: `${lessonCount} bài giảng · 12 đề kiểm tra`,
      }));
    }, 450);
  }

  readonly lazyAccordionHtml = `<ol-accordion>
  @for (mon of subjects; track mon.id) {
    <ol-accordion-item
      [title]="mon.name"
      (opened)="loadSubject(mon.id)"
      (closed)="onClosed()"
    >
      @if (loaded()[mon.id]) {
        <p>{{ loaded()[mon.id] }}</p>
      } @else {
        <p>Đang tải danh sách bài…</p>
      }
    </ol-accordion-item>
  }
</ol-accordion>`;

  readonly lazyAccordionTs = `// Cờ chặn là chính dữ liệu đã có. Không có nó thì mỗi lần bung lại gọi
// lại, và nội dung nhấp nháy "Đang tải…" dù đã sẵn.
loadSubject(id: string): void {
  if (this.loaded()[id]) return;
  this.api.getLessons(id).subscribe((ds) => {
    this.loaded.update((m) => ({ ...m, [id]: ds }));
  });
}`;

  readonly item1Open = signal<boolean>(true);
  readonly item2Open = signal<boolean>(false);
  readonly item3Open = signal<boolean>(false);

  readonly multi1 = signal<boolean>(true);
  readonly multi2 = signal<boolean>(true);

  readonly defaultAccordionCode = `<ol-accordion>
  <ol-accordion-item title="Giáo viên có thể giao bài cho nhiều lớp cùng lúc không?" [(isOpen)]="item1Open">
    <p class="mb-2 text-body">
      Thầy cô có thể giao cùng một bài cho nhiều lớp chỉ trong vài thao tác, hệ thống tự tách kết quả theo từng lớp và từng học sinh.
    </p>
    <p class="text-body">
      Ngoài ra, bạn có thể hẹn giờ mở bài và đặt hạn nộp riêng cho mỗi lớp.
    </p>
  </ol-accordion-item>

  <ol-accordion-item title="Ôn Luyện có dùng được trên điện thoại và máy tính bảng không?" [(isOpen)]="item2Open">
    <p class="text-body">
      Hệ thống hỗ trợ đầy đủ trên trình duyệt web máy tính, điện thoại thông minh và máy tính bảng thông qua ứng dụng di động iOS/Android.
    </p>
  </ol-accordion-item>

  <ol-accordion-item title="Ôn Luyện có sẵn kho đề thi và bài tập mẫu không?" [(isOpen)]="item3Open">
    <p class="text-body">
      Kho học liệu tích hợp sẵn hơn 100,000+ câu hỏi và đề thi chuẩn bám sát cấu trúc của Bộ GD&ĐT, bao gồm kỳ thi THPT, ĐGNL, ĐGTD.
    </p>
  </ol-accordion-item>
</ol-accordion>`;

  readonly defaultAccordionTs = `import { Component, signal } from '@angular/core';
import { OlAccordion, OlAccordionItem } from '@edmicro/olkit/accordion';

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [OlAccordion, OlAccordionItem],
  templateUrl: './faq.html',
})
export class FaqComponent {
  readonly item1Open = signal<boolean>(true);
  readonly item2Open = signal<boolean>(false);
  readonly item3Open = signal<boolean>(false);
}`;

  readonly separatedCode = `<ol-accordion variant="separated">
  <ol-accordion-item title="Kho học liệu Ôn Luyện có những loại nào?" [isOpen]="true">
    <p class="text-body">
      Gồm bài tập trắc nghiệm, đề thi thử bấm giờ, bài giảng video lý thuyết và lời giải chi tiết từng bước cho học sinh.
    </p>
  </ol-accordion-item>
  <ol-accordion-item title="Tôi có thể đóng góp học liệu cho Ôn Luyện không?">
    <p class="text-body">
      Ôn Luyện luôn chào đón thầy cô đóng góp học liệu chất lượng cao, có cơ chế xét duyệt và hỗ trợ nhuận bút minh bạch.
    </p>
  </ol-accordion-item>
</ol-accordion>`;

  readonly separatedTs = `import { Component } from '@angular/core';
import { OlAccordion, OlAccordionItem } from '@edmicro/olkit/accordion';

@Component({
  selector: 'app-separated-demo',
  standalone: true,
  imports: [OlAccordion, OlAccordionItem],
  template: \`
    <ol-accordion variant="separated">
      <ol-accordion-item title="Kho học liệu Ôn Luyện" [isOpen]="true">
        <p class="text-body">Nội dung thẻ dạng card độc lập.</p>
      </ol-accordion-item>
    </ol-accordion>
  \`,
})
export class SeparatedDemoComponent {}`;

  readonly alwaysOpenCode = `<ol-accordion [multiple]="true">
  <ol-accordion-item title="Mục số 1: Giữ trạng thái mở khi bấm mục khác" [(isOpen)]="multi1">
    <p class="text-body">Khi mở mục khác, mục này sẽ không tự động đóng lại nếu multiple=true.</p>
  </ol-accordion-item>
  <ol-accordion-item title="Mục số 2: Mở độc lập song song" [(isOpen)]="multi2">
    <p class="text-body">Cả 2 mục đều có thể hiển thị cùng lúc trên màn hình.</p>
  </ol-accordion-item>
</ol-accordion>`;

  readonly alwaysOpenTs = `import { Component, signal } from '@angular/core';
import { OlAccordion, OlAccordionItem } from '@edmicro/olkit/accordion';

@Component({
  selector: 'app-always-open-demo',
  standalone: true,
  imports: [OlAccordion, OlAccordionItem],
  template: \`
    <ol-accordion [multiple]="true">
      <ol-accordion-item title="Mục số 1" [(isOpen)]="multi1">
        <p class="text-body">Khi mở mục khác, mục này sẽ không tự động đóng lại nếu multiple=true.</p>
      </ol-accordion-item>
      <ol-accordion-item title="Mục số 2" [(isOpen)]="multi2">
        <p class="text-body">Cả 2 mục đều có thể hiển thị cùng lúc trên màn hình.</p>
      </ol-accordion-item>
    </ol-accordion>
  \`,
})
export class AlwaysOpenDemoComponent {
  readonly multi1 = signal(true);
  readonly multi2 = signal(true);
}`;

  readonly actionsCode = `<div class="flex flex-wrap gap-2 mb-4">
  <ol-button size="sm" color="brand" (click)="programAcc.open(0)">Mở mục 1</ol-button>
  <ol-button size="sm" color="brand" (click)="programAcc.open(1)">Mở mục 2</ol-button>
  <ol-button size="sm" color="secondary" (click)="programAcc.toggle(1)">Toggle mục 2</ol-button>
  <ol-button size="sm" [outline]="true" color="danger" (click)="programAcc.closeAll()">Đóng tất cả</ol-button>
  <ol-button size="sm" [outline]="true" color="success" (click)="programAcc.openAll()">Mở tất cả</ol-button>
</div>

<ol-accordion #programAcc [multiple]="true">
  <ol-accordion-item itemId="sec-1" title="Mục A: Điều khiển từ xa bằng Actions">
    <p class="text-body">Nội dung mục A được kích hoạt theo hàm gọi trực tiếp từ code/button.</p>
  </ol-accordion-item>
  <ol-accordion-item itemId="sec-2" title="Mục B: Hỗ trợ chỉ mục index hoặc itemId tùy chọn">
    <p class="text-body">Có thể gọi hàm open(0) theo số thứ tự hoặc open('sec-2') theo định danh id.</p>
  </ol-accordion-item>
</ol-accordion>`;

  readonly actionsTs = `import { Component, viewChild } from '@angular/core';
import { OlAccordion, OlAccordionItem } from '@edmicro/olkit/accordion'
import { OlButton } from '@edmicro/olkit/button';

@Component({
  selector: 'app-actions-demo',
  standalone: true,
  imports: [OlAccordion, OlAccordionItem, OlButton],
  template: \`
    <div class="flex flex-wrap gap-2 mb-4">
      <ol-button size="sm" color="brand" (click)="programAcc.open(0)">Mở mục 1</ol-button>
      <ol-button size="sm" color="secondary" (click)="programAcc.toggle(1)">Toggle mục 2</ol-button>
      <ol-button size="sm" [outline]="true" color="danger" (click)="programAcc.closeAll()">Đóng tất cả</ol-button>
    </div>

    <ol-accordion #programAcc [multiple]="true">
      <ol-accordion-item itemId="sec-1" title="Mục A">Nội dung mục A</ol-accordion-item>
      <ol-accordion-item itemId="sec-2" title="Mục B">Nội dung mục B</ol-accordion-item>
    </ol-accordion>
  \`,
})
export class ActionsDemoComponent {}`;

  readonly flushAccordionCode = `<ol-accordion variant="flush">
  <ol-accordion-item title="Tôi nhận hỗ trợ kỹ thuật Ôn Luyện ở đâu?" [isOpen]="true">
    <p class="text-body">
      Bạn có thể liên hệ tổng đài hỗ trợ kỹ thuật hoặc gửi yêu cầu qua kênh chat trực tuyến 24/7 trên ứng dụng.
    </p>
  </ol-accordion-item>
  <ol-accordion-item title="Gặp lỗi khi làm bài thì báo cho ai?">
    <p class="text-body">
      Mỗi câu hỏi đều có nút Báo lỗi trực tiếp, đội ngũ chuyên môn sẽ kiểm tra và phản hồi trong vòng 15 phút.
    </p>
  </ol-accordion-item>
</ol-accordion>`;

  readonly flushAccordionTs = `import { Component } from '@angular/core';
import { OlAccordion, OlAccordionItem } from '@edmicro/olkit/accordion';
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-flush-demo',
  standalone: true,
  imports: [OlAccordion, OlAccordionItem],
  template: \`
    <ol-accordion variant="flush">
      <ol-accordion-item title="Hỗ trợ kỹ thuật" [isOpen]="true">
        <p class="text-body">Hỗ trợ 24/7 qua hotline và chat.</p>
      </ol-accordion-item>
    </ol-accordion>
  \`,
})
export class FlushDemoComponent {}`;

  // API Reference Metadata
  readonly accordionProperties: DocApiProperty[] = [
    {
      name: 'multiple',
      type: 'boolean',
      default: 'false',
      description: 'Cho phép mở nhiều accordion item cùng một lúc (chế độ alwaysOpen).',
    },
    {
      name: 'variant',
      type: "'bordered' | 'flush' | 'separated'",
      default: "'bordered'",
      description:
        'Kiểu viền hiển thị: bordered (có khung bo viền), flush (tràn viền không bo), separated (tách rời từng thẻ).',
    },
  ];

  readonly accordionMethods: DocApiMethod[] = [
    {
      name: 'open(indexOrId)',
      parameters: 'indexOrId: number | string',
      returnType: 'void',
      description: 'Mở một mục accordion theo vị trí index hoặc itemId.',
    },
    {
      name: 'close(indexOrId)',
      parameters: 'indexOrId: number | string',
      returnType: 'void',
      description: 'Đóng một mục accordion theo vị trí index hoặc itemId.',
    },
    {
      name: 'toggle(indexOrId)',
      parameters: 'indexOrId: number | string',
      returnType: 'void',
      description: 'Bật/tắt đóng mở mục accordion chỉ định.',
    },
    {
      name: 'openAll()',
      parameters: '()',
      returnType: 'void',
      description: 'Mở toàn bộ tất cả các mục trong accordion.',
    },
    {
      name: 'closeAll()',
      parameters: '()',
      returnType: 'void',
      description: 'Thu gọn/đóng toàn bộ tất cả các mục trong accordion.',
    },
    {
      name: 'getItem(indexOrId)',
      parameters: 'indexOrId: number | string',
      returnType: 'OlAccordionItem | undefined',
      description: 'Truy xuất instance của item theo index hoặc itemId.',
    },
  ];

  readonly itemProperties: DocApiProperty[] = [
    {
      name: 'itemId',
      type: 'string',
      default: 'auto-generated',
      description: 'Mã định danh duy nhất cho từng mục accordion.',
    },
    {
      name: 'title',
      type: 'string',
      default: "''",
      description: 'Tiêu đề hiển thị trên thanh header của accordion item.',
    },
    {
      name: 'isOpen',
      type: 'boolean (model signal)',
      default: 'false',
      description: 'Trạng thái đóng/mở của mục (hỗ trợ two-way binding).',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Vô hiệu hoá mục — không mở/đóng được và hiển thị mờ.',
    },
  ];

  readonly itemEvents: DocApiEvent[] = [
    {
      name: 'opened',
      type: 'void',
      description: 'Sự kiện kích hoạt khi mục accordion bắt đầu mở ra.',
    },
    {
      name: 'closed',
      type: 'void',
      description: 'Sự kiện kích hoạt khi mục accordion bị đóng lại.',
    },
  ];

  readonly itemMethods: DocApiMethod[] = [
    {
      name: 'open()',
      parameters: '()',
      returnType: 'void',
      description: 'Mở trực tiếp mục hiện tại.',
    },
    {
      name: 'close()',
      parameters: '()',
      returnType: 'void',
      description: 'Đóng trực tiếp mục hiện tại.',
    },
    {
      name: 'toggle()',
      parameters: '()',
      returnType: 'void',
      description: 'Đảo trạng thái đóng/mở của mục hiện tại.',
    },
  ];

  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'title', type: 'text', value: 'Cách nộp bài tập', default: '' },
    { name: 'isOpen', type: 'boolean', value: true, default: false },
    { name: 'disabled', type: 'boolean', value: false, default: false },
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
