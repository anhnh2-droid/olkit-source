import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent, ButtonComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';

@Component({
  selector: 'app-card-doc',
  standalone: true,
  imports: [CommonModule, CardComponent, ButtonComponent, DocExampleComponent],
  templateUrl: './card-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardDocComponent {
  readonly defaultCardCode = `<ol-card>
  <h5 class="text-xl font-bold tracking-tight text-heading mb-2">
    OlKit Design System
  </h5>
  <p class="font-normal text-body text-sm mb-4">
    Hệ thống component UI chuẩn hoá cho toàn bộ hệ sinh thái Ôn Luyện với Angular 22 và Tailwind CSS v4.
  </p>
  <div>
    <ol-button size="sm">Xem chi tiết</ol-button>
  </div>
</ol-card>`;
}
