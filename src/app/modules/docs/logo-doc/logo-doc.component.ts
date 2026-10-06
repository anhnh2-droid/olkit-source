import { ChangeDetectionStrategy, Component } from '@angular/core';
import { OlLogo } from '../../../../../projects/olkit/src/lib/logo/logo.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

/**
 * Trang Logo — `ol-logo`, 4 bản thật từ Figma `Logo ol` (#6603:1269).
 *
 * Bản trước (tới 2026-10-06) vẽ logo GIẢ: ô vuông chữ "OL" + chữ "Ôn Luyện",
 * không giống logo thật ở điểm nào.
 */
@Component({
  selector: 'app-logo-doc',
  standalone: true,
  imports: [OlLogo, FigmaLinkComponent, DocExampleComponent, DocApiTableComponent],
  templateUrl: './logo-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LogoDocComponent {
  /** Nền navy của `ol-app-nav` — cùng hai token, không ghi cứng mã màu. */
  readonly navyBg =
    'linear-gradient(164.52deg, var(--bg-app-nav-from) 0%, var(--bg-app-nav-to) 100%)';

  readonly importTs = `import { Component } from '@angular/core';
import { OlLogo } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [OlLogo],
  template: \`<ol-logo />\`,
})
export class MyHeader {}`;

  readonly variantsCode = `<!-- Dài: cú mèo + "nluyện.vn" (tỉ lệ ~5:1) -->
<ol-logo variant="full" tone="color" [height]="40" />

<!-- Vuông: chỉ cú mèo — favicon, menu thu gọn, ô nhỏ -->
<ol-logo variant="mark" tone="color" [height]="40" />`;

  readonly toneCode = `<!-- Nền SÁNG cố định (thẻ trắng, trang in) -->
<ol-logo tone="color" />

<!-- Nền TỐI / brand cố định (menu navy, banner brand) -->
<ol-logo tone="white" />

<!-- Nền đổi theo chế độ (bg-neutral-primary…): sáng → màu, .dark → trắng -->
<ol-logo tone="auto" />`;

  readonly appNavCode = `<!-- 1. Mặc định: logo của kit — mở = bản dài, thu gọn = bản vuông;
     logoTone="auto": chế độ sáng logo màu, chế độ tối logo trắng -->
<ol-app-nav [config]="config" [(collapsed)]="collapsed" />

<!-- 2. Luôn trắng ở cả hai chế độ -->
<ol-app-nav [config]="config" logoTone="white" />

<!-- 3. Ảnh của bạn: logoSrc khi mở, logoMarkSrc khi thu gọn -->
<ol-app-nav
  [config]="config"
  logoSrc="/assets/brand/logo-full.svg"
  logoMarkSrc="/assets/brand/logo-mark.svg"
/>

<!-- 4. Tự vẽ hoàn toàn — thắng cả hai cách trên -->
<ol-app-nav [config]="config">
  <ng-template olAppNavLogo let-collapsed>
    @if (collapsed) {
      <ol-logo variant="mark" tone="white" [height]="40" />
    } @else {
      <a routerLink="/" class="flex items-center gap-2">
        <ol-logo tone="white" [height]="28" />
        <span class="text-xs text-white/70">Trường THPT A</span>
      </a>
    }
  </ng-template>
</ol-app-nav>`;

  readonly api: DocApiProperty[] = [
    {
      name: 'variant',
      type: "'full' | 'mark'",
      default: "'full'",
      description: 'full: cú mèo + chữ (dài). mark: chỉ cú mèo (vuông) — menu thu gọn, ô nhỏ.',
    },
    {
      name: 'tone',
      type: "'auto' | 'color' | 'white'",
      default: "'auto'",
      description:
        'Chọn theo MÀU NỀN: color trên nền sáng, white trên nền tối/brand, auto khi nền đổi theo chế độ sáng/tối (màu ở sáng, trắng ở .dark).',
    },
    {
      name: 'height',
      type: 'number',
      default: '32',
      description: 'Chiều cao (px); rộng tự theo tỉ lệ. Bản dài cao 32px rộng ~164px.',
    },
    {
      name: 'alt',
      type: 'string',
      default: "'Ôn Luyện'",
      description: 'Tên đọc cho trình đọc màn hình (host mang role="img").',
    },
  ];
}
