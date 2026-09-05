import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TooltipComponent, ButtonComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import { DocApiProperty, DocApiEvent, DocApiMethod, DocApiTableComponent } from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-tooltip-doc',
  standalone: true,
  imports: [CommonModule, TooltipComponent, ButtonComponent, DocExampleComponent, DocApiTableComponent],
  templateUrl: './tooltip-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TooltipDocComponent {
  readonly defaultTooltipCode = `<ol-tooltip content="Tooltip hiển thị trên đỉnh">
  <ol-button color="brand">Rê chuột vào đây (Top)</ol-button>
</ol-tooltip>`;

  readonly placementTooltipCode = `<div class="flex flex-wrap items-center gap-4 py-8">
  <ol-tooltip content="Tooltip vị trí Top" placement="top">
    <ol-button color="secondary" size="sm">Top</ol-button>
  </ol-tooltip>

  <ol-tooltip content="Tooltip vị trí Right" placement="right">
    <ol-button color="secondary" size="sm">Right</ol-button>
  </ol-tooltip>

  <ol-tooltip content="Tooltip vị trí Bottom" placement="bottom">
    <ol-button color="secondary" size="sm">Bottom</ol-button>
  </ol-tooltip>

  <ol-tooltip content="Tooltip vị trí Left" placement="left">
    <ol-button color="secondary" size="sm">Left</ol-button>
  </ol-tooltip>
</div>`;

  readonly triggerTooltipCode = `<!-- Click Trigger và Light Theme -->
<ol-tooltip content="Tooltip kích hoạt khi Click" trigger="click" theme="light">
  <ol-button color="brand" [outline]="true">Bấm vào để xem Tooltip (Click)</ol-button>
</ol-tooltip>`;

  readonly actionsCode = `<!-- Điều khiển bằng Methods: show(), hide(), toggle() -->
<div class="flex items-center gap-2 mb-4">
  <ol-button size="xs" color="brand" (click)="customTip.show()">Show</ol-button>
  <ol-button size="xs" color="danger" (click)="customTip.hide()">Hide</ol-button>
  <ol-button size="xs" color="secondary" (click)="customTip.toggle()">Toggle</ol-button>
</div>

<ol-tooltip #customTip content="Được kích hoạt từ xa bằng Action code" trigger="click">
  <span class="inline-block p-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-mono text-xs text-body font-semibold">
    Phần tử mục tiêu
  </span>
</ol-tooltip>`;

  // API Reference Metadata
  readonly tooltipProperties: DocApiProperty[] = [
    { name: 'content', type: 'string', default: "''", description: 'Nội dung chữ hoặc hướng dẫn hiển thị trong tooltip.' },
    { name: 'placement', type: "'top' | 'bottom' | 'left' | 'right'", default: "'top'", description: 'Vị trí neo hiển thị của tooltip so với phần tử mục tiêu.' },
    { name: 'trigger', type: "'hover' | 'click'", default: "'hover'", description: 'Hành động kích hoạt (rê chuột hoặc nhấp chuột).' },
    { name: 'theme', type: "'dark' | 'light'", default: "'dark'", description: 'Giao diện nền tối (dark) hoặc sáng (light).' },
  ];

  readonly tooltipEvents: DocApiEvent[] = [
    { name: 'opened', type: 'void', description: 'Sự kiện kích hoạt khi tooltip bắt đầu hiển thị.' },
    { name: 'closed', type: 'void', description: 'Sự kiện kích hoạt khi tooltip bị ẩn đi.' },
  ];

  readonly tooltipMethods: DocApiMethod[] = [
    { name: 'show()', parameters: '()', returnType: 'void', description: 'Hiển thị tooltip.' },
    { name: 'hide()', parameters: '()', returnType: 'void', description: 'Ẩn tooltip.' },
    { name: 'toggle()', parameters: '()', returnType: 'void', description: 'Đảo trạng thái ẩn/hiện của tooltip.' },
  ];
}
