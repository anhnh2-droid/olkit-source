import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocKhiNaoDungComponent } from '../../../common/doc-khi-nao-dung/doc-khi-nao-dung.component';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OlCollapse, OlButton, OlIcon } from '@edmicro/olkit';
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
    DocKhiNaoDungComponent,
  ],
  templateUrl: './collapse-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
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
import { OlCollapse, OlButton } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [OlCollapse, OlButton],
  templateUrl: './demo.component.html',
})
export class DemoComponent {
  readonly collapsed = signal(true);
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
