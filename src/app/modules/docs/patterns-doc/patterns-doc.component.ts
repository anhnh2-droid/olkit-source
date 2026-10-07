import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  OL_PATTERN_TYPES,
  OlPattern,
} from '../../../../../projects/olkit/src/lib/pattern/pattern.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

/**
 * Trang Hoạ tiết — `ol-pattern`, 20 kiểu thật từ Figma component "Pattern"
 * (#1240:55097). Bản trước (tới 2026-10-07) chỉ có 2 mẫu viết tay (lưới chấm,
 * dải phát sáng) không có trong Figma, dùng màu bậc số `indigo-700`.
 */
@Component({
  selector: 'app-patterns-doc',
  standalone: true,
  imports: [OlPattern, FigmaLinkComponent, DocExampleComponent, DocApiTableComponent],
  templateUrl: './patterns-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatternsDocComponent {
  readonly types = OL_PATTERN_TYPES;
  /** Nền navy của `ol-app-nav` — token, không ghi cứng mã màu. */
  readonly navyBg =
    'linear-gradient(164.52deg, var(--bg-app-nav-from) 0%, var(--bg-app-nav-to) 100%)';

  readonly setupCode = `/* angular.json — file RIÊNG, không nằm trong olkit.css: 20 SVG (1,1 MB)
   chỉ được tải đúng kiểu đang hiện trên trang */
"styles": [
  "src/styles.css",
  "node_modules/@edmicro/olkit/styles/patterns.css"
]`;

  readonly bannerCode = `<!-- Nền tối: nét trắng, đậm 0,2–0,4 -->
<div class="relative overflow-hidden rounded-lg bg-brand p-6 text-white">
  <ol-pattern type="tech" class="text-white" [opacity]="0.25" />
  <div class="relative">Nội dung banner</div>
</div>

<!-- Nền sáng: nét brand, nhạt 0,08–0,15 -->
<div class="relative overflow-hidden rounded-lg bg-neutral-primary p-6">
  <ol-pattern type="big-comb" class="text-fg-brand" [opacity]="0.12" />
  <div class="relative">Nội dung thẻ</div>
</div>`;

  readonly fitCode = `<ol-pattern type="creative" fit="cover" />    <!-- phủ kín, cắt phần thừa -->
<ol-pattern type="creative" fit="contain" />  <!-- hiện trọn hình -->
<ol-pattern type="lines-modern" fit="repeat" /> <!-- lặp hình gốc -->

<!-- Nền cả trang: đứng yên khi cuộn -->
<ol-pattern type="squares" position="fixed" class="text-fg-brand" [opacity]="0.08" />`;

  readonly api: DocApiProperty[] = [
    {
      name: 'type',
      type: 'PatternType — 20 kiểu (OL_PATTERN_TYPES)',
      default: "'lines'",
      description:
        'lines · rounded-lines · creative · diamond-right · diamond-left · vertical-lines · oblique-lines · dots · lines-modern · squares · modern · comb · tech · tech-square · tech-squares · technology · comb-linear · big-comb · lines-oblique · technology-top — đúng tên Figma.',
    },
    {
      name: 'fit',
      type: "'cover' | 'contain' | 'repeat'",
      default: "'cover'",
      description:
        'cover phủ kín (cắt phần thừa) · contain hiện trọn hình · repeat lặp hình gốc theo kích thước thật (~1512×776).',
    },
    {
      name: 'position',
      type: "'absolute' | 'fixed'",
      default: "'absolute'",
      description:
        'absolute phủ khối cha (cha cần relative + overflow-hidden) · fixed phủ cả màn, đứng yên khi cuộn.',
    },
    {
      name: 'opacity',
      type: 'number',
      default: '1',
      description: 'Độ đậm 0–1. Nền sáng thường 0,06–0,15; nền tối 0,15–0,4.',
    },
  ];
}
