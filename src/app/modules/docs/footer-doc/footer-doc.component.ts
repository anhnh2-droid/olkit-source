import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { CommonModule } from '@angular/common';
import { OlFooter } from '@edmicro/olkit/footer';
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
  selector: 'app-footer-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlFooter,
    OlIcon,
    DocExampleComponent,
    DocPlaygroundComponent,
    DocApiTableComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './footer-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info })],
})
export class FooterDocComponent {
  readonly playgroundControls: PlaygroundControl[] = [
    {
      name: 'container',
      label: 'Khung giới hạn',
      type: 'boolean',
      value: true,
      default: true,
      hint: 'Tắt đi thì chân trang trải hết bề ngang — dùng khi trang đã có khung bao ngoài.',
    },
  ];

  /**
   * Suy từ `playgroundControls`, KHÔNG viết tay: khởi tạo rỗng thì lượt render
   * đầu tiên mọi input nhận `undefined`.
   */
  readonly pgState = signal<Record<string, string | number | boolean>>(
    Object.fromEntries(this.playgroundControls.map((c) => [c.name, c.value])),
  );

  readonly namNay = new Date().getFullYear();

  readonly basicHtml = `<ol-footer>
  <span class="text-sm text-body">© 2026 Ôn Luyện. Bảo lưu mọi quyền.</span>
  <ul class="flex flex-wrap items-center gap-4 text-sm text-body">
    <li><a href="#" class="hover:underline">Giới thiệu</a></li>
    <li><a href="#" class="hover:underline">Chính sách</a></li>
    <li><a href="#" class="hover:underline">Liên hệ</a></li>
  </ul>
</ol-footer>`;

  readonly basicTs = `import { Component } from '@angular/core';
import { OlFooter } from '@edmicro/olkit/footer';
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  standalone: true,
  imports: [OlFooter],
  templateUrl: './demo.component.html',
})
export class DemoComponent {}`;

  readonly fullWidthHtml = `<ol-footer [container]="false">
  <span class="text-sm text-body">© 2026 Ôn Luyện. Bảo lưu mọi quyền.</span>
  <ul class="flex flex-wrap items-center gap-4 text-sm text-body mt-3 md:mt-0">
    <li><a href="#" class="hover:underline">Điều khoản</a></li>
    <li><a href="#" class="hover:underline">Trợ giúp</a></li>
  </ul>
</ol-footer>`;

  readonly apiProperties: DocApiProperty[] = [
    {
      name: 'container',
      type: 'input<boolean>',
      default: 'true',
      description: 'Giới hạn nội dung trong khung rộng tối đa và căn giữa theo lưới bố cục.',
    },
  ];
}
