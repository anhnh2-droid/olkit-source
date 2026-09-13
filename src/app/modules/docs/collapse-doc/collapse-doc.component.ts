import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocKhiNaoDungComponent } from '../../../common/doc-khi-nao-dung/doc-khi-nao-dung.component';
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
    DocKhiNaoDungComponent,
  ],
  templateUrl: './collapse-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollapseDocComponent {
  readonly basicCollapsed = signal(true);
  readonly controlledCollapsed = signal(false);

  readonly basicHtml = `<ol-button (btnClick)="collapsed.set(!collapsed())">
  {{ collapsed() ? 'Mở ra' : 'Thu gọn' }}
</ol-button>

<ol-collapse [(collapsed)]="collapsed">
  <p class="text-sm text-body">Nội dung ẩn hiện theo trạng thái gập.</p>
</ol-collapse>`;

  readonly basicTs = `import { Component, signal } from '@angular/core';
import { CollapseComponent, ButtonComponent } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [CollapseComponent, ButtonComponent],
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
  ];
}
