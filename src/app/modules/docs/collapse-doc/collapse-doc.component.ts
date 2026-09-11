import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CollapseComponent, ButtonComponent, IconComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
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
    CollapseComponent,
    ButtonComponent,
    IconComponent,
    DocExampleComponent,
    DocApiTableComponent,
  ],
  templateUrl: './collapse-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollapseDocComponent {
  readonly gapCoBan = signal(true);
  readonly gapDieuKhien = signal(false);

  readonly coBanHtml = `<ol-button (btnClick)="gap.set(!gap())">
  {{ gap() ? 'Mở ra' : 'Thu gọn' }}
</ol-button>

<ol-collapse [(collapsed)]="gap">
  <p class="text-sm text-body">Nội dung ẩn hiện theo trạng thái gập.</p>
</ol-collapse>`;

  readonly coBanTs = `import { Component, signal } from '@angular/core';
import { CollapseComponent, ButtonComponent } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [CollapseComponent, ButtonComponent],
  templateUrl: './demo.component.html',
})
export class DemoComponent {
  readonly gap = signal(true);
}`;

  readonly apiProperties: DocApiProperty[] = [
    {
      name: 'collapsed',
      type: 'model<boolean>',
      default: 'true',
      description:
        'Trạng thái gập. Dùng hai chiều `[(collapsed)]` hoặc gọi `toggle()` trên chính component.',
    },
  ];
}
