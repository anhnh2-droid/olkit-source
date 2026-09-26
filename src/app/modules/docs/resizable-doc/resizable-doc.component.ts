import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlResizable, OlButton, OlIcon } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-resizable-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlResizable,
    OlButton,
    OlIcon,
    DocExampleComponent,
    DocApiTableComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './resizable-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResizableDocComponent {
  readonly splitRatio = signal<number>(35);
  readonly lastSaved = signal<number | null>(null);

  readonly verticalRatio = signal<number>(60);
  readonly lockedRatio = signal<number>(50);

  readonly basicHtml = `<ol-resizable [(ratio)]="tiLe" (resizeEnd)="luuTiLe($event)">
  <div first>Danh sách đề thi</div>
  <div second>Nội dung đề</div>
</ol-resizable>`;

  readonly basicTs = `readonly tiLe = signal(35);

// (resizeEnd) bắn khi người dùng THẢ tay hoặc nhấn phím — không bắn liên tục
// từng nhịp kéo. Đây là lúc lưu tỉ lệ xuống máy chủ, không phải mỗi pixel.
luuTiLe(phanTram: number): void {
  this.api.luuTuyChon({ tiLeKhungTrai: phanTram }).subscribe();
}`;

  readonly directionHtml = `<!-- Chia dọc: khe first ở TRÊN, second ở dưới -->
<ol-resizable direction="vertical" [(ratio)]="tiLe">
  <div first>Soạn đề</div>
  <div second>Xem trước</div>
</ol-resizable>`;

  readonly limitHtml = `<!-- Không khung nào nhỏ hơn 30% — dùng khi cả hai bên đều có
     nội dung tối thiểu phải đọc được -->
<ol-resizable [(ratio)]="tiLe" [minRatio]="30" [maxRatio]="70" />

<!-- Tắt hẳn: vạch vẫn hiện nhưng không kéo, không Tab vào -->
<ol-resizable [(ratio)]="tiLe" [disabled]="true" />`;

  readonly resizableApiProperties: DocApiProperty[] = [
    {
      name: 'ratio',
      type: 'model<number>',
      default: '50',
      description:
        'Tỉ lệ khung ĐẦU, phần trăm. Hai chiều nên nơi dùng lưu lại được. Dùng phần trăm chứ không pixel: đổi cỡ cửa sổ thì hai khung giãn theo, còn lưu pixel thì khung sau nuốt toàn bộ phần thêm.',
    },
    {
      name: 'direction',
      type: "input<'horizontal' | 'vertical'>",
      default: "'horizontal'",
      description: "Chia ngang (trái/phải) hay dọc (trên/dưới). 'vertical' thì khe first ở TRÊN.",
    },
    {
      name: 'minRatio',
      type: 'input<number>',
      default: '15',
      description: 'Chặn dưới, phần trăm. Giữ cho khung không biến mất hẳn.',
    },
    {
      name: 'maxRatio',
      type: 'input<number>',
      default: '85',
      description: 'Chặn trên, phần trăm.',
    },
    {
      name: 'keyboardStep',
      type: 'input<number>',
      default: '2',
      description: 'Bước đổi mỗi lần nhấn mũi tên, phần trăm.',
    },
    {
      name: 'disabled',
      type: 'input<boolean>',
      default: 'false',
      description: 'Vạch vẫn hiện nhưng không kéo được, không Tab vào.',
    },
    {
      name: 'ariaLabel',
      type: 'input<string>',
      default: "'Kéo để đổi tỉ lệ hai khung'",
      description: 'Nhãn trợ năng của vạch kéo.',
    },
    {
      name: 'resizeEnd',
      type: 'output<number>',
      default: '—',
      description:
        'Bắn khi THẢ tay hoặc nhấn phím, KHÔNG bắn liên tục lúc đang kéo. Tên khác ratioChange vì model() đã tự sinh sự kiện đó cho binding hai chiều.',
    },
  ];
}
