import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OlButton } from '@edmicro/olkit/button';
import { OlCollapse } from '@edmicro/olkit/collapse';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_info } from '@edmicro/olkit-icons/lucide';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-collapse-doc',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    OlCollapse,
    OlButton,
    OlIcon,
    DocExampleComponent,
    DocPlaygroundComponent,
    DocApiTableComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './collapse-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info })],
})
export class CollapseDocComponent {
  readonly playgroundControls: PlaygroundControl[] = [
    {
      name: 'collapsed',
      label: 'Đang gập',
      type: 'boolean',
      value: false,
      default: true,
      hint: 'Cờ hai chiều — nơi dùng thường bind [(collapsed)] với một signal.',
    },
  ];

  /**
   * Suy từ `playgroundControls`, KHÔNG viết tay: khởi tạo rỗng thì lượt render
   * đầu tiên mọi input nhận `undefined`.
   */
  readonly pgState = signal<Record<string, string | number | boolean>>(
    Object.fromEntries(this.playgroundControls.map((c) => [c.name, c.value])),
  );

  readonly basicCollapsed = signal(true);
  readonly controlledCollapsed = signal(false);

  readonly basicHtml = `<ol-button (btnClick)="collapsed.set(!collapsed())">
  {{ collapsed() ? 'Mở ra' : 'Thu gọn' }}
</ol-button>

<ol-collapse [(collapsed)]="collapsed">
  <p class="text-sm text-body">Nội dung ẩn hiện theo trạng thái gập.</p>
</ol-collapse>`;

  readonly basicTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlCollapse } from '@edmicro/olkit/collapse';

@Component({
  standalone: true,
  imports: [OlCollapse, OlButton],
  templateUrl: './demo.component.html',
})
export class DemoComponent {
  readonly collapsed = signal(true);
}`;

  /**
   * Mã mẫu RIÊNG cho ví dụ 2. Trước đây nó dùng chung `basicHtml` với ví dụ
   * 1, nhưng điểm khác biệt duy nhất của ví dụ này nằm đúng ở giá trị khởi
   * tạo — dùng chung thì người đọc không thấy chỗ khác nhau (BUG-023).
   */
  readonly openByDefaultHtml = `<ol-button (btnClick)="dangGap.set(!dangGap())">
  {{ dangGap() ? 'Mở ra' : 'Thu gọn' }}
</ol-button>

<ol-collapse [(collapsed)]="dangGap">
  <p class="text-sm text-body">Nội dung hiện ngay khi trang tải.</p>
</ol-collapse>`;

  readonly openByDefaultTs = `import { Component, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlCollapse } from '@edmicro/olkit/collapse';
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlCollapse, OlButton],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  // false = ĐANG MỞ SẴN. Đặt true thì vùng nội dung gập từ đầu.
  readonly dangGap = signal(false);
}`;

  readonly apiProperties: DocApiProperty[] = [
    {
      name: 'collapsed',
      type: 'model<boolean>',
      default: 'true',
      description:
        'Trạng thái gập. Dùng hai chiều `[(collapsed)]` hoặc gọi `toggle()` trên chính component.',
    },
    {
      name: 'contentId',
      type: 'input<string>',
      default: "'ol-collapse-<n>' (tự sinh)",
      description:
        'id của vùng nội dung, để nút điều khiển trỏ vào bằng aria-controls. Tự sinh nên thường không cần truyền.',
    },
  ];
}
