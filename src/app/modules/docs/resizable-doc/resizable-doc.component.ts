import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { OlResizable } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiTableComponent,
  DocApiProperty,
} from '../../../common/doc-api-table/doc-api-table.component';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';

@Component({
  selector: 'app-resizable-doc',
  standalone: true,
  imports: [OlResizable, DocExampleComponent, DocApiTableComponent, DocWhenToUseComponent],
  templateUrl: './resizable-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResizableDocComponent {
  readonly splitH = signal(40);
  readonly splitV = signal(35);
  readonly lastEnd = signal<number | null>(null);

  readonly basicHtml = `<ol-resizable [(size)]="tiLe" (sizeChangeEnd)="luu($event)">
  <div first class="p-4">Danh sách đề thi</div>
  <div second class="p-4">Nội dung đề đang xem</div>
</ol-resizable>`;

  readonly basicTs = `readonly tiLe = signal(40);

// (sizeChangeEnd) bắn khi THẢ chuột, không bắn liên tục trong lúc kéo —
// nên lưu vào localStorage ở đây là một lượt ghi, không phải hàng trăm.
luu(phanTram: number): void {
  localStorage.setItem('ti-le-khung', String(phanTram));
}`;

  readonly verticalHtml = `<!-- Chia dọc: khung trên / khung dưới -->
<ol-resizable direction="vertical" [(size)]="tiLe" [minSize]="20" [maxSize]="80">
  <div first class="p-4">Đề bài</div>
  <div second class="p-4">Bài làm của học sinh</div>
</ol-resizable>`;

  readonly keyboardTs = `// Thanh kéo có role="separator" và tabindex="0" — Tab tới rồi dùng:
//   ← →  (hoặc ↑ ↓ khi chia dọc)  đổi theo keyboardStep
//   Home                          về chặn dưới
//   End                           về chặn trên
//
// Chỉ kéo được bằng chuột thì người dùng bàn phím không đổi được tỉ lệ,
// và đây là thao tác không có đường thay thế nào khác.`;

  readonly apiProperties: DocApiProperty[] = [
    {
      name: 'direction',
      type: "input<'horizontal' | 'vertical'>",
      default: "'horizontal'",
      description: 'Chia trái/phải hay trên/dưới. Đổi cả con trỏ lẫn phím mũi tên dùng được.',
    },
    {
      name: 'size',
      type: 'model<number>',
      default: '50',
      description:
        'Phần trăm khung ĐẦU, hai chiều. Lưu theo phần trăm chứ không pixel — pixel thì đổi cửa sổ là tỉ lệ vỡ.',
    },
    {
      name: 'minSize',
      type: 'input<number>',
      default: '10',
      description: 'Chặn dưới, phần trăm. Kẹp ở đây để một khung không biến mất hẳn.',
    },
    {
      name: 'maxSize',
      type: 'input<number>',
      default: '90',
      description: 'Chặn trên, phần trăm.',
    },
    {
      name: 'keyboardStep',
      type: 'input<number>',
      default: '5',
      description: 'Bước nhảy mỗi lần nhấn mũi tên, phần trăm.',
    },
    {
      name: 'disabled',
      type: 'input<boolean>',
      default: 'false',
      description: 'Bỏ tabindex và chặn cả chuột lẫn bàn phím.',
    },
    {
      name: 'ariaLabel',
      type: 'input<string>',
      default: "'Kéo để đổi tỉ lệ hai khung'",
      description: 'Nhãn trợ năng của thanh kéo.',
    },
    {
      name: 'sizeChangeEnd',
      type: 'output<number>',
      default: '—',
      description:
        'Bắn khi THẢ chuột hoặc sau mỗi lần nhấn phím — không bắn liên tục trong lúc kéo. Dùng để lưu tỉ lệ mà không ghi hàng trăm lượt.',
    },
  ];
}
