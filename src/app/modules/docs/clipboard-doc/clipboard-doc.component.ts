import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocKhiNaoDungComponent } from '../../../common/doc-khi-nao-dung/doc-khi-nao-dung.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { CommonModule } from '@angular/common';
import { ClipboardComponent, IconComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-clipboard-doc',
  standalone: true,
  imports: [
    CommonModule,
    ClipboardComponent,
    IconComponent,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocKhiNaoDungComponent,
  ],
  templateUrl: './clipboard-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClipboardDocComponent {
  readonly maCaiDat = 'npm i @edmicro/olkit';
  readonly maIcon = '<ol-icon name="check-circle" size="sm" />';

  readonly basicHtml = `<ol-clipboard targetValue="npm i @edmicro/olkit" />`;

  readonly basicTs = `import { Component } from '@angular/core';
import { ClipboardComponent } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [ClipboardComponent],
  templateUrl: './demo.component.html',
})
export class DemoComponent {}`;

  readonly ghepHtml = `<div class="flex items-center gap-2 rounded-md border border-default bg-neutral-secondary-medium px-3 py-2">
  <code class="flex-1 font-mono text-xs text-body">npm i &#64;edmicro/olkit</code>
  <ol-clipboard targetValue="npm i &#64;edmicro/olkit" />
</div>`;

  readonly thoiGianHtml = `<!-- Giữ trạng thái "Copied!" trong 5 giây thay vì 2 giây mặc định -->
<ol-clipboard targetValue="mã cần sao chép" [resetAfter]="5000" />`;

  readonly apiProperties: DocApiProperty[] = [
    {
      name: 'targetValue',
      type: 'input<string>',
      default: "''",
      description: 'Chuỗi được ghi vào bộ nhớ tạm. Rỗng thì bấm nút không làm gì.',
    },
    {
      name: 'resetAfter',
      type: 'input<number>',
      default: '2000',
      description: 'Sau bao nhiêu mili giây thì nút quay lại biểu tượng sao chép ban đầu.',
    },
  ];

  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'targetValue', type: 'text', value: 'OLKIT-2026', default: '' },
    {
      name: 'resetAfter',
      type: 'number',
      value: 2000,
      default: 2000,
      min: 500,
      max: 10000,
      hint: 'Thời gian giữ trạng thái đã chép (ms)',
    },
  ];

  readonly pgState = signal<Record<string, string | number | boolean>>({});
}
