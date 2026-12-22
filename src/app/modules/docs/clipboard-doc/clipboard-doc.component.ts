import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { CommonModule } from '@angular/common';
import { OlClipboard } from '@edmicro/olkit/clipboard';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_info } from '@edmicro/olkit-icons/lucide';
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
    OlClipboard,
    OlIcon,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './clipboard-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info })],
})
export class ClipboardDocComponent {
  readonly installCommand = 'npm i @edmicro/olkit';
  readonly maIcon = '<ol-icon name="check-circle" size="sm" />';

  readonly basicHtml = `<ol-clipboard targetValue="npm i @edmicro/olkit" />`;

  readonly basicTs = `import { Component } from '@angular/core';
import { OlClipboard } from '@edmicro/olkit/clipboard';
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  standalone: true,
  imports: [OlClipboard],
  templateUrl: './demo.component.html',
})
export class DemoComponent {}`;

  readonly textHtml = `<ol-clipboard text="thpt-chuvanan.edu.vn" targetValue="thpt-chuvanan.edu.vn" />`;

  readonly ghepHtml = `<div class="flex items-center gap-2 rounded-md border border-default bg-neutral-secondary-medium px-3 py-2">
  <code class="flex-1 font-mono text-xs text-body">npm i &#64;edmicro/olkit</code>
  <ol-clipboard targetValue="npm i &#64;edmicro/olkit" />
</div>`;

  readonly thoiGianHtml = `<!-- Giữ trạng thái "Đã sao chép" trong 5 giây thay vì 2 giây mặc định -->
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
    {
      name: 'ariaLabel',
      type: 'input<string>',
      default: "'Sao chép'",
      description: 'Nhãn trợ năng của nút sao chép.',
    },
    {
      name: 'copiedText',
      type: 'input<string>',
      default: "'Đã sao chép'",
      description: 'Chú thích và lời đọc cho trình đọc màn hình khi đã chép xong.',
    },
    {
      name: 'text',
      type: 'input<string>',
      default: "''",
      description:
        'Giá trị hiện cạnh biểu tượng, nằm trong cùng một nút. Rỗng thì nút chỉ có biểu tượng.',
    },
    {
      name: 'failedText',
      type: 'input<string>',
      default: "'Không sao chép được'",
      description: 'Lời báo khi trình duyệt không cho ghi vào bộ nhớ tạm.',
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
    { name: 'copiedText', type: 'text', value: 'Đã sao chép', default: 'Đã sao chép' },
    { name: 'text', type: 'text', value: '', default: '' },
    {
      name: 'failedText',
      type: 'text',
      value: 'Không sao chép được',
      default: 'Không sao chép được',
    },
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
